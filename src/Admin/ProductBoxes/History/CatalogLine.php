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

namespace Fflmonkey\Feed\Admin\ProductBoxes\History;

/**
 * One of FFL Monkey's changes to the product as the log says it: the fields it rewrote, then each value it set that a line can say. Pure.
 */
final class CatalogLine {

    /** The product's fields in the order its page shows them; any other field follows, by name. */
    public const FIELD_ORDER = ['title', 'description', 'category', 'manufacturer', 'product_class', 'model_number', 'condition'];

    /** The fields a line can say the new value of. */
    public const VALUED_FIELDS = ['category', 'manufacturer', 'product_class', 'model_number', 'condition'];

    /**
     * Which sentence a catalog change is.
     *
     * @param array<string,mixed> $entry The catalog_edit entry.
     *
     * @return array<string,mixed> `catalog_edit` with every field, or `catalog_values` with the rewritten fields and the values set.
     */
    public static function what(array $entry): array {

        $fields = is_array($entry['fields'] ?? null) ? array_values(array_filter($entry['fields'], 'is_string')) : [];
        $values = self::values(is_array($entry['changes'] ?? null) ? $entry['changes'] : []);

        if ($values === []) {
            return ['say' => 'catalog_edit', 'fields' => self::inFieldOrder($fields)];
        }

        $set = [];

        foreach (self::inFieldOrder(array_keys($values)) as $field) {
            $set[] = ['field' => $field, 'value' => $values[$field]];
        }

        return [
            'say'       => 'catalog_values',
            'rewritten' => self::inFieldOrder(array_values(array_diff($fields, array_keys($values)))),
            'values'    => $set,
        ];
    }

    /**
     * The new values a line can say: a field it knows, with a value, the first of each.
     *
     * @param array<mixed> $changes The backend's `changes`.
     *
     * @return array<string,string> Each value by field.
     */
    private static function values(array $changes): array {

        $values = [];

        foreach ($changes as $change) {
            if (!is_array($change) || !is_string($change['field'] ?? null) || !is_string($change['value'] ?? null)) {
                continue;
            }

            if (in_array($change['field'], self::VALUED_FIELDS, true) && !isset($values[$change['field']])) {
                $values[$change['field']] = $change['value'];
            }
        }

        return $values;
    }

    /**
     * The product's fields in the order its page shows them, then any others by name.
     *
     * @param list<string> $fields The backend's field names.
     *
     * @return list<string> The same names, ordered.
     */
    private static function inFieldOrder(array $fields): array {

        usort($fields, static function (string $left, string $right): int {

            $byRank = self::rank($left) <=> self::rank($right);

            return $byRank !== 0 ? $byRank : strcmp($left, $right);
        });

        return $fields;
    }

    /**
     * A field's place in the page's order; every unknown field shares the last.
     *
     * @param string $field The field.
     *
     * @return int The place.
     */
    private static function rank(string $field): int {

        $position = array_search($field, self::FIELD_ORDER, true);

        return $position === false ? count(self::FIELD_ORDER) : (int) $position;
    }
}
