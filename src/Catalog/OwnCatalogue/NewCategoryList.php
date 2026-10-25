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

// Exception messages here go back to the screens as JSON data, which they show as text, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped

use InvalidArgumentException;

/**
 * The categories the screens ask the store to make, checked: each a key, a name, and a parent that already exists or comes earlier in the list.
 */
final class NewCategoryList {

    public const MAX_CATEGORIES = 1000;

    public const MAX_NAME_LENGTH = 200;

    /**
     * Reads the list the screens sent.
     *
     * @param mixed $decoded The decoded `categories` field.
     *
     * @throws InvalidArgumentException When the list, or any entry in it, is not one the store can make.
     *
     * @return list<array{key:string, name:string, parent:?int, parent_key:?string}> The categories, in the order to make them.
     */
    public static function fromInput($decoded): array {

        if (!is_array($decoded) || $decoded === [] || count($decoded) > self::MAX_CATEGORIES) {
            throw new InvalidArgumentException('categories must list between 1 and ' . self::MAX_CATEGORIES . ' categories');
        }

        $list = [];
        $keys = [];

        foreach (array_values($decoded) as $entry) {
            $category = self::entry($entry, $keys);

            $keys[$category['key']] = true;
            $list[]                 = $category;
        }

        return $list;
    }

    /**
     * One entry, checked against the keys before it.
     *
     * @param mixed $entry The entry as sent.
     * @param array<string, true> $earlier The keys of the entries before it.
     *
     * @throws InvalidArgumentException When the entry is not one the store can make.
     *
     * @return array{key:string, name:string, parent:?int, parent_key:?string} The category.
     */
    private static function entry($entry, array $earlier): array {

        if (!is_array($entry)) {
            throw new InvalidArgumentException('each category must be an object');
        }

        $key       = self::key($entry['key'] ?? null);
        $name      = self::name($entry['name'] ?? null);
        $parent    = self::parent($entry['parent'] ?? null);
        $parentKey = $entry['parentKey'] ?? null;

        if ($parentKey === '') {
            $parentKey = null;
        }

        if (isset($earlier[$key])) {
            throw new InvalidArgumentException('a key appears twice: ' . $key);
        }

        if ($parentKey !== null && (!is_string($parentKey) || !isset($earlier[$parentKey]))) {
            throw new InvalidArgumentException('parentKey must name a category earlier in the list');
        }

        if ($parent !== null && $parentKey !== null) {
            throw new InvalidArgumentException('a category has one parent');
        }

        return ['key' => $key, 'name' => $name, 'parent' => $parent, 'parent_key' => $parentKey];
    }

    /**
     * The entry's key.
     *
     * @param mixed $key The key as sent.
     *
     * @throws InvalidArgumentException When it is not a short plain string.
     *
     * @return string The key.
     */
    private static function key($key): string {

        if (!is_string($key) || preg_match('/^[A-Za-z0-9_.:-]{1,64}$/', $key) !== 1) {
            throw new InvalidArgumentException('each category needs a key of letters, digits and _.:-');
        }

        return $key;
    }

    /**
     * The entry's name, trimmed.
     *
     * @param mixed $name The name as sent.
     *
     * @throws InvalidArgumentException When it is empty or too long.
     *
     * @return string The name.
     */
    private static function name($name): string {

        $name = is_string($name) ? trim($name) : '';

        if ($name === '' || mb_strlen($name) > self::MAX_NAME_LENGTH) {
            throw new InvalidArgumentException('each category needs a name of 1 to ' . self::MAX_NAME_LENGTH . ' characters');
        }

        return $name;
    }

    /**
     * The existing category the entry goes under.
     *
     * @param mixed $parent The id as sent, or null.
     *
     * @throws InvalidArgumentException When it is not a term id.
     *
     * @return int|null The term id, or null for the top level.
     */
    private static function parent($parent): ?int {

        if ($parent === null || $parent === '') {
            return null;
        }

        if ((!is_string($parent) && !is_int($parent)) || preg_match('/^[1-9][0-9]{0,19}$/', (string) $parent) !== 1) {
            throw new InvalidArgumentException('parent must be a category id');
        }

        return (int) $parent;
    }
}
