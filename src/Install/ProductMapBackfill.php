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

namespace Fflmonkey\Feed\Install;

// The plugin's own table, named from Schema; every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB

/**
 * Fills the canonical-id map from the post meta already in the store, in one idempotent statement.
 */
final class ProductMapBackfill {

    /**
     * Inserts a row per canonical id for the lowest live product post carrying it; rows already there are kept.
     *
     * @return int Rows inserted.
     */
    public static function run(): int {

        global $wpdb;

        $table = Schema::productMapTable();

        return (int) $wpdb->query(
            $wpdb->prepare(
                "INSERT IGNORE INTO {$table} (canonical_id, post_id)
                 SELECT CAST(pm.meta_value AS UNSIGNED), MIN(pm.post_id)
                   FROM {$wpdb->postmeta} pm
                   INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id
                  WHERE pm.meta_key = %s
                    AND p.post_type IN ('product', 'product_variation')
                    AND p.post_status != 'trash'
                  GROUP BY pm.meta_value",
                '_fflmonkey_canonical_id'
            )
        );
    }
}
