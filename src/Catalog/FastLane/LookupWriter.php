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

namespace Fflmonkey\Feed\Catalog\FastLane;

// The table name is $wpdb's prefix and a literal; what is concatenated in a loop is placeholders.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

/**
 * Refreshes `wp_wc_product_meta_lookup` for a batch in one statement, touching only the five columns a projection decides.
 */
final class LookupWriter {

    public const TABLE = 'wc_product_meta_lookup';

    /**
     * Upserts each product's lookup row. Money stays a string into the DECIMAL column.
     *
     * @param list<PendingWrite> $pending The batch.
     *
     * @return void
     */
    public function write(array $pending): void {

        global $wpdb;

        $table = $wpdb->prefix . self::TABLE;
        $rows  = [];
        $args  = [];

        foreach ($pending as $write) {
            $values   = $write->projection->lookupValues();
            $quantity = $values['stock_quantity'];

            $rows[] = '(%d, ' . ($values['min_price'] === null ? 'NULL, NULL' : '%s, %s') . ', %d, ' . ($quantity === null ? 'NULL' : '%d') . ', %s)';

            $args[] = $write->postId();

            if ($values['min_price'] !== null) {
                $args[] = $values['min_price'];
                $args[] = $values['max_price'];
            }

            $args[] = $values['onsale'];

            if ($quantity !== null) {
                $args[] = $quantity;
            }

            $args[] = $values['stock_status'];
        }

        $wpdb->query($wpdb->prepare(
            "INSERT INTO {$table}
                (product_id, min_price, max_price, onsale, stock_quantity, stock_status)
             VALUES " . implode(',', $rows) . '
             ON DUPLICATE KEY UPDATE
                min_price      = VALUES(min_price),
                max_price      = VALUES(max_price),
                onsale         = VALUES(onsale),
                stock_quantity = VALUES(stock_quantity),
                stock_status   = VALUES(stock_status)',
            $args
        ));
    }
}
