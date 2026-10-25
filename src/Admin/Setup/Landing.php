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

use Throwable;
use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Connect\SetupApi;
use Fflmonkey\Feed\Admin\ConnectPage;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Connect\SetupSession;
use Fflmonkey\Feed\Support\ErrorReference;

/**
 * The backend's answer to a create or an activation, turned into the screen that follows.
 */
final class Landing {

    /**
     * Create a licence for this store and land on the answer.
     *
     * @param bool $checkReachable Whether the backend should first check it can reach this store.
     *
     * @return string Where to send the merchant.
     */
    public function create(bool $checkReachable): string {

        $api = $this->api();

        if ($api === null) {
            return self::expired();
        }

        return $this->land($api->createLicense($checkReachable));
    }

    /**
     * Activate a licence for this store and land on the answer.
     *
     * @param string $licenseId The licence to activate.
     *
     * @return string Where to send the merchant.
     */
    public function activate(string $licenseId): string {

        $api = $this->api();

        if ($api === null) {
            return self::expired();
        }

        return $this->land($api->activate($licenseId));
    }

    /**
     * Land on the backend's answer: the next step, or the connect screen with the refusal.
     *
     * @param array<string,mixed> $response The setup API's answer to a create or an activation.
     *
     * @return string Where to send the merchant.
     */
    public function land(array $response): string {

        $session = SetupSession::forCurrentUser();

        if ($response['status'] === 410) {
            $session->forget();
            SetupFlash::expired();

            return ConnectView::page();
        }

        if ($response['status'] === 401) {
            $session->goTo('');

            return ConnectView::page();
        }

        if (!$response['ok']) {
            $session->goTo('');
            SetupFlash::error(ErrorReference::appendTo((string) $response['error'], (string) $response['reference']));

            return ConnectView::page();
        }

        return $this->arrive($session, $response['body']);
    }

    /**
     * The step the answer's `outcome` names.
     *
     * @param SetupSession $session This administrator's setup session.
     * @param array<string,mixed> $body The answer's body.
     *
     * @return string Where to send the merchant.
     */
    private function arrive(SetupSession $session, array $body): string {

        switch ($body['outcome'] ?? '') {
            case 'activated':
                return $this->connect((string) ($body['activation_code'] ?? ''));

            case 'checkout':
                $session->goTo('plan', ['license_id' => (string) ($body['license_id'] ?? '')]);

                return ConnectView::page();

            case 'takeover':
                $session->goTo('takeover', [
                    'license_id' => (string) ($body['license_id'] ?? ''),
                    'held_since' => is_string($body['held_since'] ?? null) ? $body['held_since'] : '',
                ]);

                return ConnectView::page();

            case 'unreachable':
                $probe = is_array($body['probe'] ?? null) ? $body['probe'] : [];

                $session->goTo('unreachable', [
                    'probe'        => $probe,
                    'outbound_ips' => is_array($body['outbound_ips'] ?? null) ? $body['outbound_ips'] : [],
                    'reference'    => self::logUnreachable($probe),
                ]);

                return ConnectView::page();

            case 'refused':
                $session->goTo('');
                self::flashLogged(is_string($body['message'] ?? null) ? $body['message'] : '', 'Connect refused');

                return ConnectView::page();
        }

        $session->goTo('');
        self::flashLogged(__('FFL Monkey answered in a way this version of the plugin does not understand. Nothing was changed.', 'fflmonkey-data-feed-for-woocommerce'), 'Connect answer not understood');

        return ConnectView::page();
    }

    /**
     * Logs that FFL Monkey could not reach this store, under a new reference.
     *
     * @param array<string,mixed> $probe The backend's probe: `url`, `detail`, `ms`.
     *
     * @return string The reference.
     */
    private static function logUnreachable(array $probe): string {

        return PluginLog::write('warning', sprintf(
            'FFL Monkey could not reach this store at %s: %s (%d ms).',
            (string) ($probe['url'] ?? ''),
            is_string($probe['detail'] ?? null) ? $probe['detail'] : 'no answer',
            (int) ($probe['ms'] ?? 0)
        ));
    }

    /**
     * Logs a failure under a new reference and keeps its sentence, with the reference, for the connect screen.
     *
     * @param string $message The sentence the merchant reads, or '' for none.
     * @param string $what What failed, for the log.
     *
     * @return void
     */
    private static function flashLogged(string $message, string $what): void {

        $reference = PluginLog::write('warning', $what . ': ' . $message);

        SetupFlash::error($message === '' ? '' : ErrorReference::appendTo($message, $reference));
    }

    /**
     * Claim the activation code for this store's credentials, server to server.
     *
     * @param string $code The activation code the backend issued.
     *
     * @return string The Data Feed page, or the connect screen with the refusal.
     */
    private function connect(string $code): string {

        $result = Plugin::instance()->connection()->claim($code);

        if (!($result['ok'] ?? false)) {
            SetupFlash::error(ErrorReference::appendTo((string) ($result['error'] ?? ''), (string) ($result['reference'] ?? '')));

            return ConnectView::page();
        }

        SetupSession::forCurrentUser()->forget();

        try {
            Plugin::instance()->storeCategoryReporter()->report();
        } catch (Throwable $exception) {
            PluginLog::write('error', 'Store categories could not be reported after connecting: ' . $exception->getMessage());
        }

        return add_query_arg(['page' => ConnectPage::SLUG], admin_url('admin.php'));
    }

    /**
     * The setup API on the session in hand.
     *
     * @return SetupApi|null The API, or null when the session has run out.
     */
    private function api(): ?SetupApi {

        $token = SetupSession::forCurrentUser()->token();

        if ($token === '') {
            return null;
        }

        return new SetupApi(Plugin::instance()->connection(), $token);
    }

    /**
     * The expired screen.
     *
     * @return string Where to send the merchant.
     */
    private static function expired(): string {

        SetupFlash::expired();

        return ConnectView::page();
    }
}
