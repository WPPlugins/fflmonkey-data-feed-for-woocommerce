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

namespace Fflmonkey\Feed\Sync\Heartbeat;

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Health\HeartbeatHealth;
use Fflmonkey\Feed\Sync\InitialSync\SyncState;

/**
 * What a check-in tells the backend about this store.
 */
final class HeartbeatPayload {

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var HeartbeatHealth
     */
    private $health;

    /**
     * Reads the store's settings and its health.
     *
     * @param Settings $settings The plugin's settings.
     * @param HeartbeatHealth|null $health The health summary, or the website's own.
     */
    public function __construct(Settings $settings, ?HeartbeatHealth $health = null) {

        $this->settings = $settings;
        $this->health   = $health ?? new HeartbeatHealth($settings);
    }

    /**
     * The request body: versions, the cursor, the fast lane, the published products, the walk's progress once one exists, and the health summary while it is shared.
     *
     * @param SyncState $state The walk's state.
     * @param string $cursor The highest cursor this store applied.
     * @param int|null $publishedProducts The plugin's published products, or null when not counted.
     *
     * @return array<string,mixed> The payload.
     */
    public function build(SyncState $state, string $cursor, ?int $publishedProducts = null): array {

        $payload = [
            'plugin_version' => defined('Fflmonkey\Feed\VERSION') ? \Fflmonkey\Feed\VERSION : null,
            'wp_version'     => get_bloginfo('version'),
            'woo_version'    => defined('WC_VERSION') ? WC_VERSION : null,
            'php_version'    => PHP_VERSION,
            'last_cursor'    => (int) $cursor,
            'fast_lane'      => $this->settings->fastLaneEnabled(),
        ];

        if ($publishedProducts !== null) {
            $payload['products_published'] = $publishedProducts;
        }

        // The backend accepts a started walk's status only, never `idle`.
        if ($state->hasStarted() && $state->status !== 'idle') {
            $payload['sync_status']   = $state->status;
            $payload['sync_imported'] = $state->imported;
            $payload['sync_total']    = $state->total;
        }

        $health = $this->health->summary(time());

        if ($health !== null) {
            $payload['health'] = $health;
        }

        return $payload;
    }
}
