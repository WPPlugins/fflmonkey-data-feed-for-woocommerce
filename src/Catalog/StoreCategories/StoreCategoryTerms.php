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

namespace Fflmonkey\Feed\Catalog\StoreCategories;

// One prepared read of the taxonomy. Table names are $wpdb's own; every value
// travels through prepare(). get_terms() is skipped because a language plugin
// filters it to the admin's language and would hide the merchant's categories.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * Every `product_cat` term, with whether this plugin created it and which FFL Monkey category it holds.
 */
final class StoreCategoryTerms {

    /**
     * Reads the whole taxonomy in one query.
     *
     * @return list<array{id:int, parent:int, name:string, slug:string, count:int, ours:bool, canonical_slug:?string}> Every term; `ours` is our slug meta without the adopted flag, `canonical_slug` that meta's value.
     */
    public static function read(): array {

        global $wpdb;

        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT t.term_id, tt.parent, t.name, t.slug, tt.count,
                    MAX(CASE WHEN tm.meta_key = %s THEN 1 ELSE 0 END) AS has_slug,
                    MAX(CASE WHEN tm.meta_key = %s THEN tm.meta_value ELSE NULL END) AS canonical_slug,
                    MAX(CASE WHEN tm.meta_key = %s AND tm.meta_value = '1' THEN 1 ELSE 0 END) AS adopted
               FROM {$wpdb->terms} t
               INNER JOIN {$wpdb->term_taxonomy} tt ON tt.term_id = t.term_id AND tt.taxonomy = %s
               LEFT JOIN {$wpdb->termmeta} tm ON tm.term_id = t.term_id AND tm.meta_key IN (%s, %s)
              GROUP BY t.term_id, tt.parent, t.name, t.slug, tt.count",
            CategorySynchronizer::META_CANONICAL_SLUG,
            CategorySynchronizer::META_CANONICAL_SLUG,
            CategorySynchronizer::META_ADOPTED,
            CategorySynchronizer::TAXONOMY,
            CategorySynchronizer::META_CANONICAL_SLUG,
            CategorySynchronizer::META_ADOPTED
        ), ARRAY_A);

        $terms = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $terms[] = self::term($row);
        }

        return $terms;
    }

    /**
     * One row as a term.
     *
     * @param array<string,mixed> $row The row, with `has_slug` and `adopted` as 0 or 1 and `canonical_slug` as the meta's value or null.
     *
     * @return array{id:int, parent:int, name:string, slug:string, count:int, ours:bool, canonical_slug:?string} The term.
     */
    private static function term(array $row): array {

        return [
            'id'             => (int) $row['term_id'],
            'parent'         => (int) $row['parent'],
            'name'           => (string) $row['name'],
            'slug'           => (string) $row['slug'],
            'count'          => (int) $row['count'],
            'ours'           => (int) $row['has_slug'] === 1 && (int) $row['adopted'] !== 1,
            'canonical_slug' => isset($row['canonical_slug']) && $row['canonical_slug'] !== '' ? (string) $row['canonical_slug'] : null,
        ];
    }
}
