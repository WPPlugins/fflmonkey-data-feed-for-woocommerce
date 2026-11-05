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

namespace Fflmonkey\Feed\Catalog;

use Fflmonkey\Feed\Catalog\Categories\TermNaming;
use Fflmonkey\Feed\Catalog\Categories\OurTreeFiling;
use Fflmonkey\Feed\Catalog\Categories\TermParenting;
use Fflmonkey\Feed\Catalog\Categories\OurTermCreator;
use Fflmonkey\Feed\Catalog\Categories\StorePlacement;
use Fflmonkey\Feed\Catalog\Categories\DefaultCategory;
use Fflmonkey\Feed\Catalog\Categories\MappedTermResolver;
use Fflmonkey\Feed\Catalog\Categories\CanonicalSlugLookup;

/**
 * Where a product is filed: every level of our tree in `ours` mode, one of the merchant's terms in `store` mode,
 * and the store's default category when the path resolves to nothing.
 */
final class CategorySynchronizer {

    /** Term meta holding the backend's exact, unsanitized slug: the lookup key for a term of our tree. */
    public const META_CANONICAL_SLUG = '_fflmonkey_category_slug';

    /** Term meta on a term that existed before the plugin filed into it. Such a term is never moved, renamed or deleted. */
    public const META_ADOPTED = '_fflmonkey_category_adopted';

    public const TAXONOMY = 'product_cat';

    /**
     * @readonly
     *
     * @var CategoryNameResolver|null
     */
    private $names;

    /**
     * @readonly
     *
     * @var CanonicalSlugLookup
     */
    private $lookup;

    /**
     * @readonly
     *
     * @var OurTreeFiling
     */
    private $ourTree;

    /**
     * @readonly
     *
     * @var StorePlacement
     */
    private $storePlacement;

    /**
     * Wires the two filing modes.
     *
     * @param CategoryNameResolver|null $names Our category tree as this store last saw it; null is `ours` with names titleized from slugs.
     */
    public function __construct(?CategoryNameResolver $names = null) {

        $naming = new TermNaming($names);

        $this->names   = $names;
        $this->lookup  = new CanonicalSlugLookup();
        $this->ourTree = new OurTreeFiling(
            $names,
            $this->lookup,
            new OurTermCreator($naming),
            new MappedTermResolver($naming),
            new TermParenting()
        );
        $this->storePlacement = new StorePlacement($names);
    }

    /**
     * The terms a product with this path is filed under, in either mode; the default category when none resolve.
     *
     * @param list<string> $path Cumulative dot-namespaced slugs, root first.
     *
     * @return list<int> Term ids; empty only when the store has no default category, and the caller then leaves the product's terms alone.
     */
    public function termIdsFor(array $path): array {

        $termIds = $path === [] ? [] : $this->resolvePath($path);

        if ($termIds !== []) {
            return $termIds;
        }

        $defaultId = DefaultCategory::id();

        return $defaultId === null ? [] : [$defaultId];
    }

    /**
     * `default_product_cat`, when it names a term that exists.
     *
     * @return int|null The default category's term id, or null when there is none.
     */
    public static function defaultCategoryId(): ?int {

        return DefaultCategory::id();
    }

    /**
     * Resolves a path to term ids: our tree, created as needed, or in `store` mode the leaf's placement, never a created term.
     *
     * The mode is checked here, at the one method that can reach a term creation, so it holds for every caller.
     *
     * @param list<string> $path Cumulative dot-namespaced slugs, root first.
     *
     * @return list<int> Term ids for every level, root first; in `store` mode the placement and its parents.
     */
    public function resolvePath(array $path): array {

        if ($this->names !== null && $this->names->mode() === CategoryTree::MODE_STORE) {
            return $this->storePlacement->termIdsFor($path);
        }

        return $this->ourTree->termIdsFor($path);
    }

    /**
     * Finds a term of our tree by the backend's exact slug.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     *
     * @return int|null The term id, or null when no term carries the slug.
     */
    public function findByCanonicalSlug(string $canonicalSlug): ?int {

        return $this->lookup->termIdFor($canonicalSlug);
    }
}
