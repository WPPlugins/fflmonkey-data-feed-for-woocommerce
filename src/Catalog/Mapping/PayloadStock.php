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

namespace Fflmonkey\Feed\Catalog\Mapping;

/**
 * Reads a product's stock quantity out of a catalog payload and derives its WooCommerce stock status.
 */
final class PayloadStock {

    /**
     * The stock quantity, or null when the payload carries none.
     *
     * @param mixed $value The raw `stock` value.
     *
     * @return int|null The quantity, or null.
     */
    public function quantity($value): ?int {

        return PayloadScalar::intOrNull($value);
    }

    /**
     * Out of stock when there is nothing to sell, no price to sell it at, or the product is hidden.
     *
     * @param int|null $stock The quantity, or null when unmanaged.
     * @param string|null $price The regular price, or null when unpriced.
     * @param bool $isVisible Whether the product is sellable on this store.
     *
     * @return string `instock` or `outofstock`.
     */
    public function status(?int $stock, ?string $price, bool $isVisible): string {

        if (!$isVisible || $price === null || $stock === null || $stock <= 0) {
            return 'outofstock';
        }

        return 'instock';
    }
}
