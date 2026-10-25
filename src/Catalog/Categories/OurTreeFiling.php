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

use Fflmonkey\Feed\Catalog\CategoryNameResolver;

/**
 * Files a product under every level of our tree, created as needed (`ours` mode).
 */
final class OurTreeFiling {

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
     * @var OurTermCreator
     */
    private $creator;

    /**
     * @readonly
     *
     * @var MappedTermResolver
     */
    private $mapped;

    /**
     * @readonly
     *
     * @var TermParenting
     */
    private $parenting;

    /**
     * Wires the pieces one level of the path needs.
     *
     * @param CategoryNameResolver|null $names Our category tree as this store last saw it; null maps nothing.
     * @param CanonicalSlugLookup $lookup Finds a term of ours by its canonical slug.
     * @param OurTermCreator $creator Creates a term of ours under its parent.
     * @param MappedTermResolver $mapped Resolves one of the merchant's terms a level is mapped onto.
     * @param TermParenting $parenting Keeps a term we created under its parent.
     */
    public function __construct(
        ?CategoryNameResolver $names,
        CanonicalSlugLookup $lookup,
        OurTermCreator $creator,
        MappedTermResolver $mapped,
        TermParenting $parenting
    ) {

        $this->names     = $names;
        $this->lookup    = $lookup;
        $this->creator   = $creator;
        $this->mapped    = $mapped;
        $this->parenting = $parenting;
    }

    /**
     * Resolves every level of the path, root first, creating what does not exist.
     *
     * An excluded level (mapped to "") is skipped and the next level hangs off the last one kept; a level
     * that could not be created ends the path, so nothing below it is grafted onto the wrong parent.
     *
     * @param list<string> $path Cumulative dot-namespaced slugs, root first.
     *
     * @return list<int> Term ids for every level resolved, root first.
     */
    public function termIdsFor(array $path): array {

        $termIds  = [];
        $parentId = 0;

        foreach ($path as $canonicalSlug) {
            $mappedSlug = $this->names !== null ? $this->names->mappedTo($canonicalSlug) : null;

            if ($mappedSlug === '') {
                continue;
            }

            if ($mappedSlug !== null) {
                $termId = $this->mapped->resolve($canonicalSlug, $mappedSlug);

                if ($termId !== null) {
                    $termIds[] = $termId;
                    $parentId  = $termId;
                }

                continue;
            }

            $termId = $this->ourTermFor($canonicalSlug, $parentId);

            if ($termId === null) {
                return $termIds;
            }

            $termIds[] = $termId;
            $parentId  = $termId;
        }

        return $termIds;
    }

    /**
     * The term of our tree for one level: found by canonical slug, else created; moved under its parent unless adopted.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     * @param int $parentId The level above; 0 for the root.
     *
     * @return int|null The term id, or null when it could not be created.
     */
    private function ourTermFor(string $canonicalSlug, int $parentId): ?int {

        $termId = $this->lookup->termIdFor($canonicalSlug) ?? $this->creator->create($canonicalSlug, $parentId);

        if ($termId === null) {
            return null;
        }

        if (!$this->parenting->isAdopted($termId)) {
            $this->parenting->ensureParent($termId, $parentId);
        }

        return $termId;
    }
}
