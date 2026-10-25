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

namespace Fflmonkey\Feed\Connect;

use WP_Error;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\ErrorReference;

/**
 * Tells FFL Monkey a connected store switched the plugin off or disconnected it, so it holds the store's updates
 * (`POST /api/v1/plugin/install-events`). A short timeout, every failure swallowed.
 */
final class DeactivationNotice {

    /** The product this plugin is, as the backend names it. */
    public const PRODUCT = 'data_feed';

    private const TIMEOUT = 5;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Takes the store's settings.
     *
     * @param Settings $settings The store's settings.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * Sends the switch-off notice for a connected store. A store that never connected sends nothing.
     *
     * @return void
     */
    public function send(): void {

        $this->notify('deactivated');
    }

    /**
     * Sends the disconnect notice for a connected store, before it forgets its credentials. A store that never connected sends nothing.
     *
     * @return void
     */
    public function sendDisconnection(): void {

        $this->notify('disconnected');
    }

    /**
     * Posts one notice for a connected store.
     *
     * @param string $event `deactivated` or `disconnected`.
     *
     * @return void
     */
    private function notify(string $event): void {

        if (!$this->settings->isConnected()) {
            return;
        }

        $origin = (new BackendOrigin($this->settings))->value();

        $response = wp_remote_post($origin . '/api/v1/plugin/install-events', [
            'timeout'     => self::TIMEOUT,
            'redirection' => 0,
            'headers'     => [
                'Accept'       => 'application/json',
                'Content-Type' => 'application/json',
            ],
            'body' => (string) wp_json_encode($this->payload($event)),
        ]);

        if (is_wp_error($response) || wp_remote_retrieve_response_code($response) >= 300) {
            $this->logFailure($response, $event);
        }
    }

    /**
     * Which plugin, which store and which licence: nothing else about the store.
     *
     * @param string $event `deactivated` or `disconnected`.
     *
     * @return array<string, string> The notice, with an unknown version left out.
     */
    private function payload(string $event): array {

        return array_filter([
            'event'          => $event,
            'product'        => self::PRODUCT,
            'domain'         => admin_url(),
            'plugin_version' => defined('Fflmonkey\\Feed\\VERSION') ? (string) \Fflmonkey\Feed\VERSION : '',
            'license_key'    => $this->settings->licenseKey(),
        ], static function (string $value): bool {

            return $value !== '';
        });
    }

    /**
     * Writes one warning saying what went wrong.
     *
     * @param array<string, mixed>|WP_Error $response The failed response.
     * @param string $event `deactivated` or `disconnected`.
     *
     * @return void
     */
    private function logFailure($response, string $event): void {

        PluginLog::write('warning', sprintf(
            'Could not tell FFL Monkey the plugin was %s: %s',
            $event,
            is_wp_error($response) ? $response->get_error_message() : 'HTTP ' . wp_remote_retrieve_response_code($response)
        ), ErrorReference::fromResponse($response));
    }
}
