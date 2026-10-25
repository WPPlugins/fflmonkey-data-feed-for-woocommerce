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

namespace Fflmonkey\Feed\Catalog\Refile;

// Table names are $wpdb's own; every value goes through prepare(); read fresh on every batch.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * One keyset page of imported products by post id: post id => canonical id. Trash is left alone.
 */
final class ImportedProductsPage {

    /**
     * Reads the next page after a post id.
     *
     * @param int $afterPostId The last post id filed.
     * @param int $limit Products per page.
     *
     * @return array<int, int> Canonical ids by post id; an unreadable id is 0, so the cursor still moves past it.
     */
    public function after(int $afterPostId, int $limit): array {

        global $wpdb;

        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT p.ID AS post_id, m.meta_value AS canonical_id
               FROM {$wpdb->posts} p
               INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s
              WHERE p.post_type = 'product'
                AND p.post_status <> 'trash'
                AND p.ID > %d
              ORDER BY p.ID
              LIMIT %d",
            ProductLocator::META_CANONICAL_ID,
            $afterPostId,
            $limit
        ), ARRAY_A);

        $page = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $canonicalId = (string) $row['canonical_id'];

            $page[(int) $row['post_id']] = preg_match('/^\d+$/', $canonicalId) === 1 ? (int) $canonicalId : 0;
        }

        return $page;
    }
}
