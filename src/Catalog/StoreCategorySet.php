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

/**
 * The store's categories as `PUT /store-categories` takes them: every one, ours flagged, the default always in, at most 5,000 by depth then name.
 */
final class StoreCategorySet {

    public const MAX_CATEGORIES = 5000;

    /**
     * The categories to report.
     *
     * @param list<array{id:int, parent:int, name:string, slug:string, count:int, ours:bool, canonical_slug:?string}> $terms Every `product_cat` term; `ours` is true for a term we created and the merchant did not adopt.
     * @param int|null $defaultId `default_product_cat`, or null when it names no term.
     * @param int $limit The most categories to report.
     *
     * @return array{categories:list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string}>, default_id:?string, truncated:bool} The report.
     */
    public static function build(array $terms, ?int $defaultId, int $limit = self::MAX_CATEGORIES): array {

        $limit = max(1, $limit);
        $kept  = self::byId($terms, $defaultId);

        if ($defaultId !== null && !isset($kept[$defaultId])) {
            // An id the categories do not contain is refused by the backend; null says there is none.
            $defaultId = null;
        }

        $rows        = self::sortedRows($kept);
        $isTruncated = count($rows) > $limit;

        if ($isTruncated) {
            $rows = self::cut($rows, $limit, $defaultId);
        }

        return [
            'categories' => self::withoutDepth($rows),
            'default_id' => $defaultId === null ? null : (string) $defaultId,
            'truncated'  => $isTruncated,
        ];
    }

    /**
     * Every term by id, the default never flagged ours.
     *
     * @param list<array{id:int, parent:int, name:string, slug:string, count:int, ours:bool, canonical_slug:?string}> $terms Every term.
     * @param int|null $defaultId The default category's id, or null.
     *
     * @return array<int, array{id:int, parent:int, name:string, slug:string, count:int, ours:bool, canonical_slug:?string}> The terms by id.
     */
    private static function byId(array $terms, ?int $defaultId): array {

        $byId = [];

        foreach ($terms as $term) {
            $term['ours']      = $term['ours'] && $term['id'] !== $defaultId;
            $byId[$term['id']] = $term;
        }

        return $byId;
    }

    /**
     * The kept terms as rows with their depth, by depth then name then id; a parent not kept makes a root.
     *
     * @param array<int, array{id:int, parent:int, name:string, slug:string, count:int, ours:bool, canonical_slug:?string}> $kept The kept terms by id.
     *
     * @return list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string, depth:int}> The sorted rows.
     */
    private static function sortedRows(array $kept): array {

        $parents = [];

        foreach ($kept as $id => $term) {
            $parents[$id] = ($term['parent'] > 0 && isset($kept[$term['parent']])) ? $term['parent'] : null;
        }

        $rows = [];

        foreach ($kept as $id => $term) {
            $rows[] = [
                'id'             => (string) $id,
                'parent'         => $parents[$id] === null ? null : (string) $parents[$id],
                'name'           => self::plainName($term['name']),
                'slug'           => $term['slug'],
                'count'          => max(0, $term['count']),
                'ours'           => $term['ours'],
                'canonical_slug' => $term['canonical_slug'],
                'depth'          => self::depthOf($id, $parents),
            ];
        }

        usort($rows, static function (array $left, array $right): int {

            return [$left['depth'], strtolower($left['name']), (int) $left['id']]
                <=> [$right['depth'], strtolower($right['name']), (int) $right['id']];
        });

        return $rows;
    }

    /**
     * The first rows up to the limit, with the default category taking the last place when it would be dropped.
     *
     * @param list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string, depth:int}> $rows The sorted rows.
     * @param int $limit The most rows to keep.
     * @param int|null $defaultId The default category's id, or null.
     *
     * @return list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string, depth:int}> The kept rows.
     */
    private static function cut(array $rows, int $limit, ?int $defaultId): array {

        $kept = array_slice($rows, 0, $limit);

        if ($defaultId === null || in_array((string) $defaultId, array_column($kept, 'id'), true)) {
            return $kept;
        }

        $defaultRow = self::rowWithId($rows, (string) $defaultId);

        if ($defaultRow !== null) {
            // The last place, not the first: the last row is the deepest kept, so nothing kept hangs off it.
            $kept[$limit - 1] = $defaultRow;
        }

        return self::rootedWithin($kept);
    }

    /**
     * The row with an id.
     *
     * @param list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string, depth:int}> $rows The rows.
     * @param string $id The id.
     *
     * @return array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string, depth:int}|null The row, or null when none has the id.
     */
    private static function rowWithId(array $rows, string $id): ?array {

        foreach ($rows as $row) {
            if ($row['id'] === $id) {
                return $row;
            }
        }

        return null;
    }

    /**
     * The rows with any parent not among them made a root.
     *
     * @param list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string, depth:int}> $rows The rows.
     *
     * @return list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string, depth:int}> The rows.
     */
    private static function rootedWithin(array $rows): array {

        $ids = array_column($rows, 'id');

        foreach ($rows as $index => $row) {
            if ($row['parent'] !== null && !in_array($row['parent'], $ids, true)) {
                $rows[$index]['parent'] = null;
            }
        }

        return $rows;
    }

    /**
     * The rows without their depth, as a list.
     *
     * @param list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string, depth:int}> $rows The rows.
     *
     * @return list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string}> The rows to report.
     */
    private static function withoutDepth(array $rows): array {

        return array_map(static function (array $row): array {

            unset($row['depth']);

            return $row;
        }, array_values($rows));
    }

    /**
     * Depth within the reported set, stopping at a parent cycle.
     *
     * @param int $id The term id.
     * @param array<int, int|null> $parents Each kept term's kept parent, or null.
     *
     * @return int The depth, 0 for a root.
     */
    private static function depthOf(int $id, array $parents): int {

        $depth = 0;
        $seen  = [$id => true];

        while (($parent = $parents[$id] ?? null) !== null && !isset($seen[$parent])) {
            $seen[$parent] = true;
            $id            = $parent;
            $depth++;
        }

        return $depth;
    }

    /**
     * The name as text; WordPress stores term names HTML-escaped.
     *
     * @param string $name The stored name.
     *
     * @return string The decoded name.
     */
    private static function plainName(string $name): string {

        return html_entity_decode($name, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
}
