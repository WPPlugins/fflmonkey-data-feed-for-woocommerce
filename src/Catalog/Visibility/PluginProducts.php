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

namespace Fflmonkey\Feed\Catalog\Visibility;

// Table names are $wpdb's own; every value goes through prepare(); read fresh on every step.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * Reads the products the plugin owns that are still published, and the ones carrying the hidden mark. Only `product`
 * rows are hidden: a variation follows its parent.
 */
final class PluginProducts {

    /**
     * The next published products the plugin owns, lowest post id first.
     *
     * @param int $limit How many at most.
     *
     * @return list<int> Post ids.
     */
    public function published(int $limit): array {

        global $wpdb;

        $ids = $wpdb->get_col($wpdb->prepare(
            "SELECT p.ID
               FROM {$wpdb->posts} p
              WHERE p.post_type = 'product'
                AND p.post_status = 'publish'
                AND EXISTS (SELECT 1 FROM {$wpdb->postmeta} m WHERE m.post_id = p.ID AND m.meta_key = %s)
              ORDER BY p.ID
              LIMIT %d",
            ProductLocator::META_CANONICAL_ID,
            $limit
        ));

        return array_values(array_map('intval', is_array($ids) ? $ids : []));
    }

    /**
     * Whether a product the plugin owns is still published.
     *
     * @return bool True when one is.
     */
    public function hasPublished(): bool {

        return $this->published(1) !== [];
    }

    /**
     * How many products the plugin owns are still published.
     *
     * @return int The count.
     */
    public function countPublished(): int {

        global $wpdb;

        return (int) $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(*)
               FROM {$wpdb->posts} p
              WHERE p.post_type = 'product'
                AND p.post_status = 'publish'
                AND EXISTS (SELECT 1 FROM {$wpdb->postmeta} m WHERE m.post_id = p.ID AND m.meta_key = %s)",
            ProductLocator::META_CANONICAL_ID
        ));
    }

    /**
     * The next posts carrying the hidden mark, lowest post id first.
     *
     * @param int $limit How many at most.
     *
     * @return list<int> Post ids.
     */
    public function marked(int $limit): array {

        global $wpdb;

        $ids = $wpdb->get_col($wpdb->prepare(
            "SELECT DISTINCT post_id
               FROM {$wpdb->postmeta}
              WHERE meta_key = %s
              ORDER BY post_id
              LIMIT %d",
            HiddenMark::META,
            $limit
        ));

        return array_values(array_map('intval', is_array($ids) ? $ids : []));
    }

    /**
     * Whether a post still carries the hidden mark.
     *
     * @return bool True when one does.
     */
    public function hasMarked(): bool {

        return $this->marked(1) !== [];
    }

    /**
     * How many posts carry the hidden mark.
     *
     * @return int The count.
     */
    public function countMarked(): int {

        global $wpdb;

        return (int) $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(DISTINCT post_id) FROM {$wpdb->postmeta} WHERE meta_key = %s",
            HiddenMark::META
        ));
    }
}
