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

namespace Fflmonkey\Feed\Catalog\Attributes;

/**
 * Whether two products' attribute lists are the same, as WooCommerce would store them.
 */
final class AttributeListComparison {

    /**
     * Whether two lists of attribute data hold the same attributes, values, places and flags, in any order.
     *
     * @param list<array<string, mixed>> $current The attributes the product has, as `WC_Product_Attribute::get_data()`.
     * @param list<array<string, mixed>> $next The attributes it would get, in the same shape.
     *
     * @return bool True when saving the second list would change nothing.
     */
    public static function same(array $current, array $next): bool {

        return self::normalized($current) === self::normalized($next);
    }

    /**
     * The list keyed by attribute name, each attribute in one shape.
     *
     * @param list<array<string, mixed>> $attributes The attributes.
     *
     * @return array<string, array{id: int, options: list<string>, position: int, visible: bool, variation: bool}> By name, sorted.
     */
    private static function normalized(array $attributes): array {

        $byName = [];

        foreach ($attributes as $attribute) {
            $byName[(string) ($attribute['name'] ?? '')] = [
                'id'        => (int) ($attribute['id'] ?? 0),
                'options'   => array_map('strval', array_values((array) ($attribute['options'] ?? []))),
                'position'  => (int) ($attribute['position'] ?? 0),
                'visible'   => (bool) ($attribute['visible'] ?? false),
                'variation' => (bool) ($attribute['variation'] ?? false),
            ];
        }

        ksort($byName);

        return $byName;
    }
}
