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

// Direct reads of the plugin's own meta rows: literal table names, values through prepare(), nothing cached on purpose.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Sync\InitialSync\SyncStateStore;

/**
 * How far this store has got: the highest cursor it applied and how many products it holds.
 */
final class StoreProgress {

    /**
     * @readonly
     *
     * @var SyncStateStore
     */
    private $syncStateStore;

    /**
     * Reads the walk's state for its snapshot cursor.
     *
     * @param SyncStateStore $syncStateStore The walk's state.
     */
    public function __construct(SyncStateStore $syncStateStore) {

        $this->syncStateStore = $syncStateStore;
    }

    /**
     * The highest cursor applied to a product, or the walk's snapshot cursor when that is higher.
     *
     * @return string The cursor, `0` when nothing was applied.
     */
    public function highestAppliedCursor(): string {

        global $wpdb;

        $highest = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT MAX(CAST(meta_value AS UNSIGNED))
                   FROM {$wpdb->postmeta}
                  WHERE meta_key = %s",
                Supersession::META_LAST_EVENT_ID
            )
        );

        $fromProducts = $highest === null ? 0 : (int) $highest;
        $fromWalk     = (int) ($this->syncStateStore->load()->snapshotCursor ?? 0);

        return (string) max($fromProducts, $fromWalk);
    }

    /**
     * How many products this plugin owns here.
     *
     * @return int The count.
     */
    public function productCount(): int {

        global $wpdb;

        return (int) $wpdb->get_var(
            "SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE meta_key = '_fflmonkey_canonical_id'"
        );
    }
}
