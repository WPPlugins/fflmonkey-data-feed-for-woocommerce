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

namespace Fflmonkey\Feed\Catalog\OwnCatalogue;

// Prepared reads of the posts table. Table names are $wpdb's own; every value
// travels through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * The store's own products: every product without our canonical id. Counted, and moved to the trash a batch at a time when the merchant asks.
 */
final class OwnProducts {

    /**
     * How many there are, trashed ones left out.
     *
     * @return int The count.
     */
    public function count(): int {

        global $wpdb;

        return (int) $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(*) FROM {$wpdb->posts} p
              WHERE p.post_type = %s AND p.post_status NOT IN ('trash', 'auto-draft')
                AND NOT EXISTS (SELECT 1 FROM {$wpdb->postmeta} m WHERE m.post_id = p.ID AND m.meta_key = %s AND m.meta_value <> '')",
            'product',
            ProductLocator::META_CANONICAL_ID
        ));
    }

    /**
     * Moves the next batch to the trash.
     *
     * @param int $size The most products to move.
     *
     * @return int How many went.
     */
    public function trashBatch(int $size): int {

        $trashed = 0;

        foreach ($this->nextIds($size) as $id) {
            $product = wc_get_product($id);
            $isGone  = $product ? $product->delete(false) : (bool) wp_trash_post($id);

            $trashed += $isGone ? 1 : 0;
        }

        return $trashed;
    }

    /**
     * The ids of the next products to move.
     *
     * @param int $size The most ids.
     *
     * @return list<int> The ids, oldest first.
     */
    private function nextIds(int $size): array {

        global $wpdb;

        $ids = $wpdb->get_col($wpdb->prepare(
            "SELECT p.ID FROM {$wpdb->posts} p
              WHERE p.post_type = %s AND p.post_status NOT IN ('trash', 'auto-draft')
                AND NOT EXISTS (SELECT 1 FROM {$wpdb->postmeta} m WHERE m.post_id = p.ID AND m.meta_key = %s AND m.meta_value <> '')
              ORDER BY p.ID LIMIT %d",
            'product',
            ProductLocator::META_CANONICAL_ID,
            max(1, $size)
        ));

        return array_map('intval', is_array($ids) ? $ids : []);
    }
}
