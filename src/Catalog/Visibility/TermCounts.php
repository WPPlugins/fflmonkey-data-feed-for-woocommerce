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

// The term table is $wpdb's own; every value goes through prepare(); read fresh on every page.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

/**
 * Recounts the products in each category, tag and brand a page at a time, through each taxonomy's own count callback.
 */
final class TermCounts {

    /** Terms per page. */
    public const PAGE = 50;

    private const TAXONOMIES = ['product_cat', 'product_tag', 'product_brand'];

    /**
     * Recounts the next page of terms after a term_taxonomy_id.
     *
     * @param int $afterTermTaxonomyId The last term counted, 0 before the first.
     * @param int $limit Terms per page.
     *
     * @return int|null The last term counted now, or null when none was left.
     */
    public function recountAfter(int $afterTermTaxonomyId, int $limit): ?int {

        global $wpdb;

        $taxonomies = array_values(array_filter(self::TAXONOMIES, 'taxonomy_exists'));

        if ($taxonomies === []) {
            return null;
        }

        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT term_taxonomy_id, taxonomy
               FROM {$wpdb->term_taxonomy}
              WHERE taxonomy IN (" . implode(',', array_fill(0, count($taxonomies), '%s')) . ')
                AND term_taxonomy_id > %d
              ORDER BY term_taxonomy_id
              LIMIT %d',
            array_merge($taxonomies, [$afterTermTaxonomyId, $limit])
        ), ARRAY_A);

        if (!is_array($rows) || $rows === []) {
            return null;
        }

        $byTaxonomy = [];

        foreach ($rows as $row) {
            $byTaxonomy[(string) $row['taxonomy']][] = (int) $row['term_taxonomy_id'];
        }

        foreach ($byTaxonomy as $taxonomy => $termTaxonomyIds) {
            wp_update_term_count_now($termTaxonomyIds, $taxonomy);
        }

        $last = end($rows);

        return (int) $last['term_taxonomy_id'];
    }
}
