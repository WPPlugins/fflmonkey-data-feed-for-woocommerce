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
 * The "Availability: In store" attribute a product carries while the shop holds units of its own.
 */
final class InStoreAttribute {

    public const SLUG = 'availability';

    public const NAME = 'Availability';

    public const VALUE = 'In store';

    /** The units the shop holds itself, as the backend last stated them. */
    public const META = '_fflmonkey_in_house_stock';

    /**
     * Whether a count files the product under In store.
     *
     * @param int|null $inHouseStock The units the shop holds itself, or null when unknown.
     *
     * @return bool True when it holds at least one.
     */
    public static function isInStore(?int $inHouseStock): bool {

        return $inHouseStock !== null && $inHouseStock > 0;
    }

    /**
     * Whether a mapped attribute is this one.
     *
     * @param array{name: string, slug: string, options: list<string>} $attribute The mapped attribute.
     *
     * @return bool True for the Availability attribute.
     */
    public static function isIt(array $attribute): bool {

        return $attribute['slug'] === self::SLUG;
    }

    /**
     * The mapped attributes with this one last when the shop holds units, and without any other under its slug.
     *
     * @param list<array{name: string, slug: string, options: list<string>}> $attributes The mapped attributes.
     * @param int|null $inHouseStock The units the shop holds itself, or null when unknown.
     *
     * @return list<array{name: string, slug: string, options: list<string>}> The attributes.
     */
    public static function apply(array $attributes, ?int $inHouseStock): array {

        $kept = array_values(array_filter($attributes, static function (array $attribute): bool {

            return !self::isIt($attribute);
        }));

        if (!self::isInStore($inHouseStock)) {
            return $kept;
        }

        $kept[] = ['name' => self::NAME, 'slug' => self::SLUG, 'options' => [self::VALUE]];

        return $kept;
    }
}
