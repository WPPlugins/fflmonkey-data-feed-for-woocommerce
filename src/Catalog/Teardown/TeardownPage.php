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

namespace Fflmonkey\Feed\Catalog\Teardown;

// Table names are $wpdb's own; every value goes through prepare(); read fresh on every batch.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Catalog\Visibility\HiddenMark;

/**
 * The next page of plugin-owned products that are not drafts yet, or that the licence's stop hid, lowest post id first.
 */
final class TeardownPage {

    /**
     * Reads the page. Drafting a row and taking its hidden mark moves it out, so a batch that drafts shrinks the next one.
     *
     * @param int $limit Products per page.
     *
     * @return list<int> Post ids.
     */
    public function next(int $limit): array {

        global $wpdb;

        // A bare join: `meta_value` is unindexed, and WP_Query's meta joins are slower for a query that runs repeatedly.
        $ids = $wpdb->get_col($wpdb->prepare(
            "SELECT p.ID
               FROM {$wpdb->posts} p
               JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s
              WHERE p.post_type = 'product'
                AND (p.post_status NOT IN ('draft', 'trash')
                     OR (p.post_status = 'draft'
                         AND EXISTS (SELECT 1 FROM {$wpdb->postmeta} h WHERE h.post_id = p.ID AND h.meta_key = %s)))
              ORDER BY p.ID
              LIMIT %d",
            ProductLocator::META_CANONICAL_ID,
            HiddenMark::META,
            $limit
        ));

        return array_values(array_map('intval', is_array($ids) ? $ids : []));
    }
}
