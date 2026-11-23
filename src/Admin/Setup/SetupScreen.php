<?php

/**
 * Data Feed by FFL Monkey.
 *
 * Fills a WooCommerce store with its distributors' catalogs at the shop's own
 * prices and keeps price, stock and availability current.
 *
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation; either version 2 of the License, or (at your option)
 * any later version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
 * more details.
 *
 * @package   Fflmonkey\Feed
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

declare(strict_types=1);

namespace Fflmonkey\Feed\Admin\Setup;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Connect\SetupApi;
use Fflmonkey\Feed\Connect\LandingFacts;
use Fflmonkey\Feed\Connect\SetupSession;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Admin\Updates\AutoUpdatePrompt;

/**
 * Which connect screen to draw for a store that is not connected, and the values it is drawn from.
 */
final class SetupScreen {

    /** The query parameter naming a screen: `register`, `login`, `create`, `checkout`. */
    public const PARAM = 'ffl_setup';

    /**
     * Draw the screen for where this administrator's setup stands.
     *
     * @return void
     */
    public function render(): void {

        $flash           = SetupFlash::take();
        $requestedScreen = self::queryValue(self::PARAM);

        if ($requestedScreen === 'checkout') {
            PlanViews::checkoutTab(['outcome' => self::queryValue('outcome'), 'reference' => ErrorReference::parse(self::queryValue('reference'))]);

            return;
        }

        if ($flash['expired']) {
            AccountViews::expired([]);

            return;
        }

        $session = SetupSession::forCurrentUser();
        $token   = $session->token();

        if ($token === '') {
            $this->signedOut($requestedScreen, $flash);

            return;
        }

        $this->fromBackend(new SetupApi(Plugin::instance()->connection(), $token), $session, $requestedScreen, $flash);
    }

    /**
     * Draw the screen for the state the setup API reports on the session in hand.
     *
     * @param SetupApi $setupApi The setup API on the session's token.
     * @param SetupSession $session This administrator's setup session.
     * @param string $requestedScreen The screen the query asked for, or ''.
     * @param array{error:string, errors:list<string>, old:array<string,string>, expired:bool} $flash What the last handler left for this load.
     *
     * @return void
     */
    private function fromBackend(SetupApi $setupApi, SetupSession $session, string $requestedScreen, array $flash): void {

        $response = $setupApi->session();

        if ($response['status'] === 410) {
            $session->forget();
            AccountViews::expired([]);

            return;
        }

        if (!$response['ok']) {
            $this->signedOut($requestedScreen, self::withError($flash, ErrorReference::appendTo((string) $response['error'], (string) $response['reference'])));

            return;
        }

        $sessionState = $response['body'];

        if (empty($sessionState['signed_in'])) {
            $this->signedOut($requestedScreen, $flash);

            return;
        }

        $this->signedIn($setupApi, $session, $sessionState, $flash);
    }

    /**
     * The door, or the register or sign-in form the query asked for.
     *
     * @param string $requestedScreen The screen the query asked for, or ''.
     * @param array{error:string, errors:list<string>, old:array<string,string>, expired:bool} $flash What the last handler left for this load.
     *
     * @return void
     */
    private function signedOut(string $requestedScreen, array $flash): void {

        $facts  = (new LandingFacts(Plugin::instance()->connection()))->get();
        $values = [
            'store_label'  => self::localStoreLabel(),
            'website_name' => (string) get_bloginfo('name'),
            'error'        => $flash['error'],
            'form_errors'  => $flash['errors'],
            'old'          => $flash['old'],
        ];

        if ($requestedScreen === 'register' || $requestedScreen === 'login') {
            $account = array_merge($values, [
                'social'     => AccountScreenValues::social($facts['social']),
                'person'     => AccountScreenValues::person(),
                'forgot_url' => AccountScreenValues::forgotUrl(),
            ]);

            if ($requestedScreen === 'register') {
                RegisterView::register($account);

                return;
            }

            AccountViews::login($account);

            return;
        }

        LandingView::landing(array_merge($values, $facts, [
            'wall'              => ConnectView::wallRows($facts['wall']),
            'asks_auto_updates' => (new AutoUpdatePrompt())->isDue(),
        ]));
    }

    /**
     * The step in hand, else the screen that connects this store.
     *
     * @param SetupApi $setupApi The setup API on the session's token.
     * @param SetupSession $session This administrator's setup session.
     * @param array<string,mixed> $sessionState The setup API's session answer.
     * @param array{error:string, errors:list<string>, old:array<string,string>, expired:bool} $flash What the last handler left for this load.
     *
     * @return void
     */
    private function signedIn(SetupApi $setupApi, SetupSession $session, array $sessionState, array $flash): void {

        $values = self::signedInValues($sessionState, $flash['error']);

        if ($this->drewStep($setupApi, $session, $values)) {
            return;
        }

        RetryView::retry($values);
    }

    /**
     * The values every signed-in screen reads.
     *
     * @param array<string,mixed> $sessionState The setup API's session answer.
     * @param string $error The sentence to show, or ''.
     *
     * @return array<string,mixed> `email`, `store_label`, `website_name`, `domain`, `product`, `product_label`, `platform`, `error`.
     */
    private static function signedInValues(array $sessionState, string $error): array {

        return [
            'email'         => (string) ($sessionState['user']['email'] ?? ''),
            'store_label'   => (string) ($sessionState['store']['label'] ?? self::localStoreLabel()),
            'website_name'  => (string) ($sessionState['store']['website_name'] ?? ''),
            'domain'        => (string) ($sessionState['store']['domain'] ?? ''),
            'product'       => (string) ($sessionState['product'] ?? 'data_feed'),
            'product_label' => (string) ($sessionState['product_label'] ?? 'Data Feed'),
            'platform'      => (string) ($sessionState['platform'] ?? 'woocommerce'),
            'error'         => $error,
        ];
    }

    /**
     * Draw the screen of the step the session holds, when it holds one.
     *
     * @param SetupApi $setupApi The setup API on the session's token.
     * @param SetupSession $session This administrator's setup session.
     * @param array<string,mixed> $values The signed-in values; `error` is set when the plan could not be asked for.
     *
     * @return bool Whether a screen was drawn.
     */
    private function drewStep(SetupApi $setupApi, SetupSession $session, array &$values): bool {

        $step = $session->step();

        switch ($step['screen']) {
            case 'unreachable':
                UnreachableView::unreachable(array_merge($values, [
                    'probe'        => is_array($step['probe'] ?? null) ? $step['probe'] : [],
                    'outbound_ips' => is_array($step['outbound_ips'] ?? null) ? $step['outbound_ips'] : [],
                    'reference'    => ErrorReference::parse((string) ($step['reference'] ?? '')),
                ]));

                return true;

            case 'takeover':
                TakeoverView::takeover(array_merge($values, [
                    'license_id' => (string) ($step['license_id'] ?? ''),
                    'held_since' => (string) ($step['held_since'] ?? ''),
                ]));

                return true;

            case 'plan':
                return $this->plan($setupApi, $session, $values, (string) ($step['license_id'] ?? ''));
        }

        return false;
    }

    /**
     * The plan picker, when the licence has something to buy, or the screen that finishes connecting once it has nothing left to buy.
     *
     * @param SetupApi $setupApi The setup API on the session's token.
     * @param SetupSession $session This administrator's setup session.
     * @param array<string,mixed> $values The signed-in values; `error` is set when the plan could not be asked for.
     * @param string $licenseId The licence the plan step holds, or ''.
     *
     * @return bool Whether a screen was drawn; false leaves the step and goes on to the list.
     */
    private function plan(SetupApi $setupApi, SetupSession $session, array &$values, string $licenseId): bool {

        if ($licenseId === '') {
            $session->goTo('');

            return false;
        }

        $offer = $setupApi->plan($licenseId);

        if ($offer['ok'] && ($offer['body']['outcome'] ?? '') === 'entitled') {
            FinishView::finish($values);

            return true;
        }

        if (!$offer['ok'] || ($offer['body']['outcome'] ?? '') !== 'checkout') {
            $session->goTo('');

            if (!$offer['ok']) {
                $values = self::withError($values, ErrorReference::appendTo((string) $offer['error'], (string) $offer['reference']));
            }

            return false;
        }

        $body = $offer['body'];

        PlanViews::plan(array_merge($values, [
            'license_id'     => $licenseId,
            'license_name'   => (string) ($body['license']['name'] ?? ''),
            'plans'          => (array) ($body['plans'] ?? []),
            'guarantee_days' => (int) ($body['guarantee_days'] ?? 0),
            'card_up_front'  => !empty($body['card_up_front']),
            'distributors'   => (new LandingFacts(Plugin::instance()->connection()))->get()['distributors'],
        ]));

        return true;
    }

    /**
     * The values with an error, unless one is already set.
     *
     * @param array<string,mixed> $values Values with an `error` key.
     * @param string $error The sentence to show.
     *
     * @return array<string,mixed> The values, with `error` filled when it was ''.
     */
    private static function withError(array $values, string $error): array {

        if ($values['error'] !== '') {
            return $values;
        }

        $values['error'] = $error;

        return $values;
    }

    /**
     * A query parameter of this page, read as a key.
     *
     * @param string $name The parameter's name.
     *
     * @return string The value as a key, or '' when absent.
     */
    private static function queryValue(string $name): string {

        // Read-only: which screen to draw, which no nonce has to protect.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        return isset($_GET[$name]) ? sanitize_key(wp_unslash($_GET[$name])) : '';
    }

    /**
     * This store as the backend names it (`shop.example.com`, `127.0.0.1:8888`): the admin URL's host and port.
     *
     * @return string The host, with `:port` when the URL carries one.
     */
    public static function localStoreLabel(): string {

        $urlParts = wp_parse_url(admin_url());
        $host     = is_array($urlParts) && isset($urlParts['host']) ? (string) $urlParts['host'] : '';

        return isset($urlParts['port']) ? $host . ':' . (int) $urlParts['port'] : $host;
    }
}
