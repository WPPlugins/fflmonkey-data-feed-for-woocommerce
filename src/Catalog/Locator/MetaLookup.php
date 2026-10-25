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

namespace Fflmonkey\Feed\Catalog\Locator;

// Core tables named from $wpdb's own properties; every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * The authoritative lookup: `_fflmonkey_canonical_id` in post meta, lowest live product post first.
 */
final class MetaLookup {

    /**
     * The lowest live product post per canonical id.
     *
     * @param list<int> $canonicalIds The canonical product ids.
     *
     * @return array<int,int> Canonical id to post id, missing ids absent.
     */
    public function find(array $canonicalIds): array {

        global $wpdb;

        $placeholders = implode(',', array_fill(0, count($canonicalIds), '%s'));

        $rows = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT pm.meta_value AS canonical_id, MIN(pm.post_id) AS post_id
                   FROM {$wpdb->postmeta} pm
                   INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id
                  WHERE pm.meta_key = %s
                    AND pm.meta_value IN ({$placeholders})
                    AND p.post_type IN ('product', 'product_variation')
                    AND p.post_status != 'trash'
                  GROUP BY pm.meta_value",
                array_merge([ProductLocator::META_CANONICAL_ID], array_map('strval', $canonicalIds))
            ),
            ARRAY_A
        );

        $found = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $found[(int) $row['canonical_id']] = (int) $row['post_id'];
        }

        return $found;
    }

    /**
     * Every live product post carrying this canonical id, lowest first.
     *
     * @param int $canonicalId The canonical product id.
     *
     * @return list<int> The post ids.
     */
    public function findAll(int $canonicalId): array {

        global $wpdb;

        $ids = $wpdb->get_col(
            $wpdb->prepare(
                "SELECT pm.post_id
                   FROM {$wpdb->postmeta} pm
                   INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id
                  WHERE pm.meta_key = %s
                    AND pm.meta_value = %s
                    AND p.post_type IN ('product', 'product_variation')
                    AND p.post_status != 'trash'
                  ORDER BY pm.post_id ASC",
                ProductLocator::META_CANONICAL_ID,
                (string) $canonicalId
            )
        );

        return array_map('intval', $ids);
    }
}
