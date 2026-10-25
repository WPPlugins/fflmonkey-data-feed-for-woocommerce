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
 * Reads a category tree's mode, version and rows out of the endpoint's body or any shape the plugin has cached.
 */
final class CategoryTreeReader {

    /**
     * The category mode; anything but an explicit `store` is `ours`.
     *
     * @param mixed $mode The `category_mode` value.
     *
     * @return string `ours` or `store`.
     */
    public static function mode($mode): string {

        return $mode === CategoryTree::MODE_STORE ? CategoryTree::MODE_STORE : CategoryTree::MODE_OURS;
    }

    /**
     * The version of the store's answers.
     *
     * @param mixed $version The `version` value.
     *
     * @return string|null The version as a string (an int becomes its digits, so 0 is "0"), or null when absent or blank.
     */
    public static function version($version): ?string {

        if (is_int($version)) {
            return (string) $version;
        }

        return is_string($version) && $version !== '' ? $version : null;
    }

    /**
     * The rows by slug, in the order given; a row without a slug or a name is dropped.
     *
     * @param array<array-key,mixed> $categories The endpoint's list of objects, or a cached `slug => row` map in any of its shapes.
     * @param bool $isList True for the endpoint's list, false for a cached map.
     *
     * @return array<string, array{name:string, mapped_to:?string, mapped_term_id:?int, parent:?string}> The rows.
     */
    public static function rows(array $categories, bool $isList): array {

        $rows = [];

        foreach ($categories as $key => $category) {
            if (!$isList && self::isBareName($key, $category)) {
                $rows[$key] = ['name' => $category, 'mapped_to' => null, 'mapped_term_id' => null, 'parent' => null];

                continue;
            }

            $slug = self::slugOf($key, $category, $isList);

            if ($slug === null) {
                continue;
            }

            $rows[$slug] = self::rowOf($category);
        }

        return $rows;
    }

    /**
     * Whether a cached entry is the oldest cache shape, a bare `slug => name`.
     *
     * @param mixed $key The map key.
     * @param mixed $category The map value.
     *
     * @return bool True for a non-empty string under a non-empty string key.
     */
    private static function isBareName($key, $category): bool {

        return is_string($category) && is_string($key) && $key !== '' && $category !== '';
    }

    /**
     * The slug of a row that has both a slug and a name.
     *
     * @param mixed $key The map key, the slug of a cached row.
     * @param mixed $category The row.
     * @param bool $isList True when the slug is inside the row.
     *
     * @return string|null The slug, or null for a row to drop.
     */
    private static function slugOf($key, $category, bool $isList): ?string {

        if (!is_array($category)) {
            return null;
        }

        $slug = $isList ? ($category['slug'] ?? null) : $key;
        $name = $category['name'] ?? null;

        if (!is_string($slug) || $slug === '' || !is_string($name) || $name === '') {
            return null;
        }

        return $slug;
    }

    /**
     * One row's fields, each narrowed to its type.
     *
     * @param array<string,mixed> $category The row, with a string name.
     *
     * @return array{name:string, mapped_to:?string, mapped_term_id:?int, parent:?string} The row.
     */
    private static function rowOf(array $category): array {

        $mappedTo = $category['mapped_to'] ?? null;
        $parent   = $category['parent'] ?? null;

        return [
            'name' => $category['name'],
            // Null, '' and a slug are three different answers; '' is an exclusion.
            'mapped_to'      => is_string($mappedTo) ? $mappedTo : null,
            'mapped_term_id' => self::termId($category['mapped_term_id'] ?? null),
            'parent'         => is_string($parent) && $parent !== '' ? $parent : null,
        ];
    }

    /**
     * A term id from the string the contract sends, or from a JSON number.
     *
     * @param mixed $id The `mapped_term_id` value.
     *
     * @return int|null The positive id, or null.
     */
    private static function termId($id): ?int {

        if (is_int($id) && $id > 0) {
            return $id;
        }

        if (is_string($id) && preg_match('/^\d+$/', $id) === 1 && (int) $id > 0) {
            return (int) $id;
        }

        return null;
    }
}
