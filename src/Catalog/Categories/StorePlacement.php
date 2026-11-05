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
use Fflmonkey\Feed\Catalog\CategoryNameResolver;
use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * The one term a product goes under in `store` mode: the leaf's placement, checked against the terms that exist. Never creates one.
 */
final class StorePlacement {

    /**
     * @readonly
     *
     * @var CategoryNameResolver|null
     */
    private $names;

    /**
     * Wires the tree the placements come from.
     *
     * @param CategoryNameResolver|null $names Our category tree as this store last saw it; null places nothing.
     */
    public function __construct(?CategoryNameResolver $names) {

        $this->names = $names;
    }

    /**
     * Resolves the placement to a term that exists: by its id first, then by its slug.
     *
     * @param list<string> $path Cumulative dot-namespaced slugs, root first.
     *
     * @return list<int> The placement and its parents, root first; empty when nothing on the path has a placement that still exists.
     */
    public function termIdsFor(array $path): array {

        if ($this->names === null) {
            return [];
        }

        $placement = $this->names->tree()->placementFor($path);

        if ($placement === null) {
            return [];
        }

        if ($placement['term_id'] !== null && get_term($placement['term_id'], CategorySynchronizer::TAXONOMY) instanceof WP_Term) {
            return self::withParents($placement['term_id']);
        }

        if ($placement['slug'] === null) {
            return [];
        }

        $term = get_term_by('slug', $placement['slug'], CategorySynchronizer::TAXONOMY);

        return $term instanceof WP_Term ? self::withParents((int) $term->term_id) : [];
    }

    /**
     * A term and the parents above it, which already exist, so filing under them creates nothing.
     *
     * @param int $termId The term.
     *
     * @return list<int> The term ids, root first.
     */
    private static function withParents(int $termId): array {

        $parents = array_map('intval', get_ancestors($termId, CategorySynchronizer::TAXONOMY, 'taxonomy'));

        return array_merge(array_reverse($parents), [$termId]);
    }
}
