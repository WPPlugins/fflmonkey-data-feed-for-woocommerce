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

use WP_Term;
use WP_Error;
use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * The term already there when wp_insert_term() refuses: from the error's data, else by slug.
 */
final class InsertCollision {

    /**
     * Digs the existing term id out of a failed insert.
     *
     * @param WP_Error $error What wp_insert_term() answered.
     * @param string $slug The slug the insert asked for.
     *
     * @return int|null The existing term id, or null when the failure was not a collision.
     */
    public static function existingTermId(WP_Error $error, string $slug): ?int {

        $data = $error->get_error_data();

        if (is_int($data) && $data > 0) {
            return $data;
        }

        if (is_array($data) && isset($data['term_id'])) {
            return (int) $data['term_id'];
        }

        $term = get_term_by('slug', $slug, CategorySynchronizer::TAXONOMY);

        return $term instanceof WP_Term ? (int) $term->term_id : null;
    }
}
