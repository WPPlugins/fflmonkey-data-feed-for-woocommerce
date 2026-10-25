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

namespace Fflmonkey\Feed\Support;

use WP_Error;
use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Admin\SupportPage;
use Fflmonkey\Feed\Admin\NativePortal;

use const Fflmonkey\Feed\VERSION;

/**
 * This plugin's licence on the Support page. The checkout plugin's copy keeps the same methods: the page calls them by name.
 */
final class SupportClient {

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    public const KEY = 'data_feed';

    /** This product's route ids start with this (`data-feed.support`). */
    private const ROUTE = 'data-feed.support';

    private const CACHE = 'fflmonkey_support_waiting_data_feed';

    private const TIMEOUT = 3;

    /**
     * Takes the store's settings, which hold the licence and the token.
     *
     * @param Settings $settings The store's settings.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * The product this client is for.
     *
     * @return string
     */
    public function key(): string {

        return self::KEY;
    }

    /**
     * The product's name.
     *
     * @return string
     */
    public function label(): string {

        return 'Data Feed';
    }

    /**
     * Whether this store can open and read tickets: only with a licence and a token.
     *
     * @return bool
     */
    public function ready(): bool {

        return $this->settings->canCallBackend();
    }

    /**
     * Tickets where FFL Monkey replied and it is the merchant's turn, cached for a minute (ten after a failure).
     *
     * @return int
     */
    public function awaitingYou(): int {

        if (!$this->ready()) {
            return 0;
        }

        $cached = get_transient(self::CACHE);

        if ($cached !== false) {
            return (int) $cached;
        }

        $response = $this->fetchTickets();
        $isOk     = !is_wp_error($response) && (int) wp_remote_retrieve_response_code($response) === 200;
        $count    = $isOk ? self::awaitingCount((string) wp_remote_retrieve_body($response)) : 0;

        if (!$isOk) {
            self::logFailure($response);
        }

        set_transient(self::CACHE, $count, ($isOk ? 1 : 10) * MINUTE_IN_SECONDS);

        return $count;
    }

    /**
     * Mounts the Support screen signed in as this licence: on the screen `$tab` names when it is one of this product's
     * Support ids, else on the ticket an email linked to, else on the list.
     *
     * @param string $tab The `ffl_tab` query value.
     * @param string $ticket The `ticket` query value.
     *
     * @return void
     */
    public function mount(string $tab, string $ticket): void {

        // The count is about to change from the screen itself.
        delete_transient(self::CACHE);

        (new NativePortal())->render(Plugin::instance()->connection()->portal(), self::route($tab, $ticket), [
            // The screen rebuilds the address from this, so a refresh opens on this licence again.
            'page'    => SupportPage::url(['product' => self::KEY]),
            'chrome'  => 'none',
            'support' => self::facts(),
        ]);
    }

    /**
     * The route to open: `data-feed.support`, or one ticket on it (`data-feed.support.ryva-9mwl`).
     *
     * @param string $tab The `ffl_tab` query value.
     * @param string $ticket The `ticket` query value.
     *
     * @return string
     */
    public static function route(string $tab, string $ticket): string {

        if (strpos($tab, self::ROUTE) === 0 && preg_match('/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/', $tab) === 1 && strlen($tab) <= 64) {
            return $tab;
        }

        $code = strtolower(preg_replace('/[^A-Za-z0-9]/', '', $ticket) ?? '');

        return strlen($code) === 8 ? self::ROUTE . '.' . substr($code, 0, 4) . '-' . substr($code, 4) : self::ROUTE;
    }

    /**
     * Asks the backend for this licence's tickets.
     *
     * @return array<string, mixed>|WP_Error The HTTP response.
     */
    private function fetchTickets() {

        return wp_remote_get($this->url(), [
            'timeout' => self::TIMEOUT,
            // A redirect is a misconfigured base or a refused token, never worth following.
            'redirection' => 0,
            'headers'     => [
                'Authorization' => 'Bearer ' . $this->settings->apiToken(),
                'Accept'        => 'application/json',
            ],
        ]);
    }

    /**
     * Writes one warning saying why the tickets could not be counted.
     *
     * @param array<string, mixed>|WP_Error $response The failed response.
     *
     * @return void
     */
    private static function logFailure($response): void {

        PluginLog::write('warning', 'Support tickets could not be counted: ' . (
            is_wp_error($response) ? $response->get_error_message() : 'HTTP ' . wp_remote_retrieve_response_code($response)
        ), ErrorReference::fromResponse($response));
    }

    /**
     * The `awaiting_you` count in a tickets response.
     *
     * @param string $body The response body.
     *
     * @return int The count, or 0 when the body is not the JSON expected.
     */
    private static function awaitingCount(string $body): int {

        $decoded = json_decode($body, true);

        return is_array($decoded) ? (int) ($decoded['awaiting_you'] ?? 0) : 0;
    }

    /**
     * What a new ticket carries about who wrote it and the store. Never a key or a password.
     *
     * @return array<string, mixed>
     */
    private static function facts(): array {

        $user = wp_get_current_user();

        return [
            'contact' => [
                'name'  => mb_substr(trim((string) $user->display_name), 0, 120),
                'email' => (string) $user->user_email,
            ],
            'pluginVersion'   => VERSION,
            'platformVersion' => (string) get_bloginfo('version'),
            'environment'     => [
                'woocommerce' => defined('WC_VERSION') ? (string) WC_VERSION : '',
                'php'         => PHP_VERSION,
                'siteUrl'     => home_url(),
            ],
        ];
    }

    /**
     * The tickets endpoint for this licence.
     *
     * @return string
     */
    private function url(): string {

        return sprintf(
            '%s/license/%s/support-requests',
            $this->settings->apiBase(),
            rawurlencode($this->settings->licenseId())
        );
    }
}
