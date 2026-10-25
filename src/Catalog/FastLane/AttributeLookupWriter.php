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
 * Keeps the in-stock flag of `wp_wc_product_attributes_lookup`, the table WooCommerce's attribute filters read, in step with a batch's stock.
 */
final class AttributeLookupWriter {

    public const TABLE = 'wc_product_attributes_lookup';

    /** @var bool|null */
    private static $hasTable;

    /**
     * Sets the in-stock flag of each product whose stock status changes. Only global attributes have rows here.
     *
     * @param list<PendingWrite> $pending The batch.
     *
     * @return void
     */
    public function write(array $pending): void {

        $cases = [];
        $ids   = [];

        foreach ($pending as $write) {
            if (!$write->stockStatusChanges()) {
                continue;
            }

            $cases[] = $write->postId();
            $cases[] = $write->projection->lookupValues()['stock_status'] === 'outofstock' ? 0 : 1;
            $ids[]   = $write->postId();
        }

        if ($ids === [] || !$this->hasTable()) {
            return;
        }

        global $wpdb;

        $table = $wpdb->prefix . self::TABLE;

        $wpdb->query($wpdb->prepare(
            "UPDATE {$table}
                SET in_stock = CASE product_id " . str_repeat('WHEN %d THEN %d ', count($ids)) . 'ELSE in_stock END
              WHERE product_id IN (' . implode(',', array_fill(0, count($ids), '%d')) . ')',
            array_merge($cases, $ids)
        ));
    }

    /**
     * Whether the store has the table; WooCommerce versions before it have nothing to keep.
     *
     * @return bool True when the table exists.
     */
    private function hasTable(): bool {

        if (self::$hasTable === null) {
            global $wpdb;

            $table = $wpdb->prefix . self::TABLE;

            self::$hasTable = $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $table)) === $table;
        }

        return self::$hasTable;
    }
}
