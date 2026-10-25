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

use Fflmonkey\Feed\Install\Schema;
use Fflmonkey\Feed\Catalog\Locator\MapLookup;
use Fflmonkey\Feed\Catalog\Locator\MetaLookup;

/**
 * Finds the WooCommerce post for a canonical product by `_fflmonkey_canonical_id`: through the map when the store has one, post meta otherwise.
 */
final class ProductLocator {

    public const META_CANONICAL_ID = '_fflmonkey_canonical_id';

    /**
     * @readonly
     *
     * @var MapLookup
     */
    private $map;

    /**
     * @readonly
     *
     * @var MetaLookup
     */
    private $meta;

    /**
     * Wires the two lookups.
     */
    public function __construct() {

        $this->map  = new MapLookup();
        $this->meta = new MetaLookup();
    }

    /**
     * The post for one canonical product.
     *
     * @param int $canonicalId The canonical product id.
     *
     * @return int|null The post id, or null when the store does not have it.
     */
    public function findByCanonicalId(int $canonicalId): ?int {

        $found = $this->findManyByCanonicalId([$canonicalId]);

        return $found[$canonicalId] ?? null;
    }

    /**
     * The posts for many canonical products at once. What the map does not answer comes from post meta and repairs the map.
     *
     * @param list<int> $canonicalIds The canonical product ids.
     *
     * @return array<int,int> Canonical id to post id, missing ids absent.
     */
    public function findManyByCanonicalId(array $canonicalIds): array {

        $canonicalIds = array_values(array_unique(array_filter(
            $canonicalIds,
            static function (int $canonicalId): bool {

                return $canonicalId > 0;
            }
        )));

        if ($canonicalIds === []) {
            return [];
        }

        $found = Schema::hasProductMap() ? $this->map->find($canonicalIds) : [];

        $missing = array_values(array_diff($canonicalIds, array_keys($found)));

        if ($missing === []) {
            return $found;
        }

        $fromMeta = $this->meta->find($missing);

        if ($fromMeta !== [] && Schema::hasProductMap()) {
            $this->remember($fromMeta);
        }

        return $found + $fromMeta;
    }

    /**
     * Every post carrying this canonical id, from post meta only, so a duplicate can be seen.
     *
     * @param int $canonicalId The canonical product id.
     *
     * @return list<int> The post ids, lowest first.
     */
    public function findAllByCanonicalId(int $canonicalId): array {

        return $this->meta->findAll($canonicalId);
    }

    /**
     * Records where canonical products live, when the store has the map.
     *
     * @param array<int,int> $postIdsByCanonicalId Canonical id to post id.
     *
     * @return void
     */
    public function remember(array $postIdsByCanonicalId): void {

        if ($postIdsByCanonicalId === [] || !Schema::hasProductMap()) {
            return;
        }

        $this->map->remember($postIdsByCanonicalId);
    }

    /**
     * Drops a post from the map, when the store has one.
     *
     * @param int $postId The post.
     *
     * @return void
     */
    public function forget(int $postId): void {

        if (!Schema::hasProductMap()) {
            return;
        }

        $this->map->forget($postId);
    }
}
