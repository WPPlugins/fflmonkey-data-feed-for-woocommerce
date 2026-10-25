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
use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * Keeps a term we created under the parent the backend says; an adopted term is the merchant's and is never moved.
 */
final class TermParenting {

    /**
     * Did the term exist before the plugin filed into it? Read from term meta, so the answer outlives the process.
     *
     * @param int $termId The term.
     *
     * @return bool True when the term carries the adopted flag.
     */
    public function isAdopted(int $termId): bool {

        return get_term_meta($termId, CategorySynchronizer::META_ADOPTED, true) === '1';
    }

    /**
     * Moves the term under the parent when it sits elsewhere. Callers check isAdopted() first.
     *
     * @param int $termId The term.
     * @param int $parentId The parent it belongs under; 0 for the root.
     *
     * @return void
     */
    public function ensureParent(int $termId, int $parentId): void {

        $term = get_term($termId, CategorySynchronizer::TAXONOMY);

        if (!$term instanceof WP_Term) {
            return;
        }

        if ((int) $term->parent === $parentId) {
            return;
        }

        wp_update_term($termId, CategorySynchronizer::TAXONOMY, ['parent' => $parentId]);
    }
}
