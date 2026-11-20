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
 * Decides which of a product's attributes are global (a storefront filter) and which stay local.
 */
final class AttributePlan {

    /**
     * Marks each attribute global or local, in the mapped order; a global one takes the filter's name, and Availability is always global.
     *
     * @param list<array{name: string, slug: string, options: list<string>}> $attributes The mapped attributes.
     * @param FilterList $filters The storefront filters.
     *
     * @return list<array{name: string, slug: string, options: list<string>, isGlobal: bool}> The planned attributes.
     */
    public function plan(array $attributes, FilterList $filters): array {

        $planned = [];

        foreach ($attributes as $attribute) {
            $name = InStoreAttribute::isIt($attribute) ? InStoreAttribute::NAME : $filters->name($attribute['slug']);

            $planned[] = [
                'name'     => $name ?? $attribute['name'],
                'slug'     => $attribute['slug'],
                'options'  => $attribute['options'],
                'isGlobal' => $name !== null,
            ];
        }

        return $planned;
    }
}
