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

namespace Fflmonkey\Feed\Catalog\Categories;

use Fflmonkey\Feed\Catalog\CategorySynchronizer;

// Table names are $wpdb's own; every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

/**
 * Finds a term of our tree by the backend's exact slug, which term meta holds; the WordPress slug is not the key.
 */
final class CanonicalSlugLookup {

    /**
     * Looks a term up by its canonical slug.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     *
     * @return int|null The term id, or null when no term carries the slug.
     */
    public function termIdFor(string $canonicalSlug): ?int {

        global $wpdb;

        $termId = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT tm.term_id
                   FROM {$wpdb->termmeta} tm
                   INNER JOIN {$wpdb->term_taxonomy} tt ON tt.term_id = tm.term_id
                  WHERE tm.meta_key = %s
                    AND tm.meta_value = %s
                    AND tt.taxonomy = %s
                  LIMIT 1",
                CategorySynchronizer::META_CANONICAL_SLUG,
                $canonicalSlug,
                CategorySynchronizer::TAXONOMY
            )
        );

        return $termId === null ? null : (int) $termId;
    }
}
