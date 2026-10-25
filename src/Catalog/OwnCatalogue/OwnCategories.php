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

namespace Fflmonkey\Feed\Catalog\OwnCatalogue;

use Fflmonkey\Feed\Catalog\CategorySynchronizer;
use Fflmonkey\Feed\Catalog\StoreCategories\StoreCategoryTerms;

/**
 * The store's own categories: every product category except ours and the default. Deleted a batch at a time when the merchant asks.
 */
final class OwnCategories {

    /**
     * Deletes the next batch. Products left in no category go to the default one.
     *
     * @param int $size The most categories to delete.
     *
     * @return array{deleted:int, remaining:int} How many went, and how many are left.
     */
    public function deleteBatch(int $size): array {

        $defaultId = CategorySynchronizer::defaultCategoryId();
        $ids       = $this->ids($defaultId);
        $deleted   = 0;

        foreach (array_slice($ids, 0, max(1, $size)) as $id) {
            $result = wp_delete_term($id, CategorySynchronizer::TAXONOMY, $defaultId !== null ? ['default' => $defaultId] : []);
            $deleted += $result === true ? 1 : 0;
        }

        return ['deleted' => $deleted, 'remaining' => max(0, count($ids) - $deleted)];
    }

    /**
     * The categories that are the merchant's own, deepest first so a parent goes after its children.
     *
     * @param int|null $defaultId The default category, which stays.
     *
     * @return list<int> The term ids.
     */
    private function ids(?int $defaultId): array {

        $terms = array_filter(
            StoreCategoryTerms::read(),
            static function (array $term) use ($defaultId): bool {

                return !$term['ours'] && $term['id'] !== $defaultId;
            }
        );

        $parentOf = [];

        foreach ($terms as $term) {
            $parentOf[$term['id']] = $term['parent'];
        }

        usort($terms, static function (array $first, array $second) use ($parentOf): int {

            return [self::depth($second['id'], $parentOf), $first['id']] <=> [self::depth($first['id'], $parentOf), $second['id']];
        });

        return array_map(static function (array $term): int {

            return $term['id'];
        }, $terms);
    }

    /**
     * How far a category sits below the top among the ones to delete.
     *
     * @param int $id The term id.
     * @param array<int, int> $parentOf Each term's parent.
     *
     * @return int 0 for a top-level category.
     */
    private static function depth(int $id, array $parentOf): int {

        $depth = 0;

        for ($at = $parentOf[$id] ?? 0; $at !== 0 && isset($parentOf[$at]) && $depth < count($parentOf); $at = $parentOf[$at]) {
            $depth++;
        }

        return $depth;
    }
}
