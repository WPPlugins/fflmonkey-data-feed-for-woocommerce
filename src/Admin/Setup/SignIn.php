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
use Fflmonkey\Feed\Connect\SetupSession;
use Fflmonkey\Feed\Support\ErrorReference;

/**
 * Register, sign in and sign out, each in a connect session opened on demand.
 */
final class SignIn {

    /** @var Landing */
    private $landing;

    /**
     * @param Landing $landing Where a new account's first licence lands.
     */
    public function __construct(Landing $landing) {

        $this->landing = $landing;
    }

    /**
     * Create the account, then create and connect this store's licence.
     *
     * @param SetupRequest $request The register form's fields.
     *
     * @return string Where to send the merchant; a JSON caller is answered instead.
     */
    public function register(SetupRequest $request): string {

        $wantsJson    = $request->wantsJson();
        $name         = $request->name();
        $email        = $request->email();
        $businessName = $request->businessName();
        $password     = $request->password();
        $confirmation = $request->passwordConfirmation();
        $heardFrom    = ['answer' => $request->heardFrom(), 'detail' => $request->heardFromDetail()];
        $old          = ['first_name' => $request->firstName(), 'last_name' => $request->lastName(), 'business_name' => $businessName, 'email' => $email, 'heard_from' => $heardFrom['answer'], 'heard_from_detail' => $heardFrom['detail']];
        $back         = ConnectView::page([SetupScreen::PARAM => 'register']);

        if (!$request->acceptedTerms()) {
            $message = __('Tick the box to agree to the Terms of Sale and Services and the Privacy Policy.', 'fflmonkey-data-feed-for-woocommerce');

            return $this->refuse($wantsJson, ['errors' => ['terms' => [$message]]], 422, ['errors' => [$message], 'old' => $old], $back);
        }

        $call = SessionCall::run(static function (SetupApi $api) use ($name, $email, $password, $confirmation, $businessName, $heardFrom): array {

            return $api->register($name, $email, $password, $confirmation, $businessName, $heardFrom['answer'], $heardFrom['detail']);
        }, $old);

        if ($call === null) {
            return $this->refuse($wantsJson, ['message' => 'unreachable'], 502, [], $back);
        }

        list($api, $response) = $call;

        if ($response['status'] === 422 && is_array($response['body']['errors'] ?? null)) {
            $errors = $response['body']['errors'];

            return $this->refuse($wantsJson, ['errors' => $errors], 422, ['errors' => self::flatten($errors), 'old' => $old], $back);
        }

        if (!$response['ok']) {
            $reference = (string) $response['reference'];
            $error     = ErrorReference::appendTo((string) $response['error'], $reference);

            return $this->refuse($wantsJson, ['message' => $error, 'reference' => $reference], 502, ['error' => $error, 'old' => $old], $back);
        }

        $next = $this->landing->land($api->createLicense(true));

        if ($wantsJson) {
            wp_send_json(['redirect' => $next], 201);
        }

        return $next;
    }

    /**
     * Sign in, then connect this store's licence.
     *
     * @param SetupRequest $request The sign-in form's fields.
     *
     * @return string Where to send the merchant.
     */
    public function login(SetupRequest $request): string {

        $email    = $request->email();
        $password = $request->password();
        $old      = ['email' => $email];
        $back     = ConnectView::page([SetupScreen::PARAM => 'login']);

        $call = SessionCall::run(static function (SetupApi $api) use ($email, $password): array {

            return $api->login($email, $password);
        }, $old);

        if ($call === null) {
            return $back;
        }

        list($api, $response) = $call;

        if (!$response['ok']) {
            SetupFlash::put(['error' => self::loginRefusal($response), 'old' => $old]);

            return $back;
        }

        return $this->landing->land($api->createLicense(true));
    }

    /**
     * Sign this install out on the backend and forget the session.
     *
     * @return string Where to send the merchant.
     */
    public function logout(): string {

        $session = SetupSession::forCurrentUser();
        $token   = $session->token();

        if ($token !== '') {
            (new SetupApi(Plugin::instance()->connection(), $token))->logout();
        }

        $session->forget();

        return ConnectView::page();
    }

    /**
     * Answer a refused register: JSON for the script, else the flash and the form again.
     *
     * @param bool $wantsJson Whether the caller asked for JSON.
     * @param array<string,mixed> $json The JSON body for the script.
     * @param int $status The JSON answer's HTTP status.
     * @param array<string,mixed> $flash What the form shows again; nothing when empty.
     * @param string $back The register form's address.
     *
     * @return string The register form's address.
     */
    private function refuse(bool $wantsJson, array $json, int $status, array $flash, string $back): string {

        if ($wantsJson) {
            wp_send_json($json, $status);
        }

        if ($flash !== []) {
            SetupFlash::put($flash);
        }

        return $back;
    }

    /**
     * The sentence a refused sign-in shows: the backend's own for a wrong email or password or too many attempts, else the failure with the reference it was logged under.
     *
     * @param array<string,mixed> $response The setup API's answer.
     *
     * @return string The message.
     */
    private static function loginRefusal(array $response): string {

        if (in_array($response['status'], [422, 429], true) && is_string($response['body']['message'] ?? null)) {
            return $response['body']['message'];
        }

        return ErrorReference::appendTo((string) $response['error'], (string) $response['reference']);
    }

    /**
     * The backend's errors by field as one list.
     *
     * @param array<string,mixed> $errors The errors by field.
     *
     * @return list<string> Every message, in order.
     */
    private static function flatten(array $errors): array {

        $list = [];

        foreach ($errors as $messages) {
            foreach ((array) $messages as $message) {
                if (is_string($message)) {
                    $list[] = $message;
                }
            }
        }

        return $list;
    }
}
