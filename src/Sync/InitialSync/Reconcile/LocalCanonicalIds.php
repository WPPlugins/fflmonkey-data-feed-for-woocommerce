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

namespace Fflmonkey\Feed\Sync\InitialSync\Reconcile;

// Core's tables by their $wpdb names, the meta key through prepare(), read uncached on purpose.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * Every canonical id this store holds on a product that is not a draft or in the trash.
 */
final class LocalCanonicalIds {

    /**
     * Reads the ids.
     *
     * @return list<int>
     */
    public function all(): array {

        global $wpdb;

        $ids = $wpdb->get_col($wpdb->prepare(
            "SELECT m.meta_value
               FROM {$wpdb->postmeta} m
               JOIN {$wpdb->posts} p ON p.ID = m.post_id
              WHERE m.meta_key = %s
                AND p.post_type = 'product'
                AND p.post_status NOT IN ('draft', 'trash')",
            ProductLocator::META_CANONICAL_ID
        ));

        return array_values(array_filter(array_map('intval', is_array($ids) ? $ids : [])));
    }
}
