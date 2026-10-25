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

namespace Fflmonkey\Feed\Admin\Orders\Sourcing;

use WC_Product;

/**
 * Whether an order line ships to a licensed dealer, decided the way FFL Checkout split the order.
 */
final class DealerLines {

    /** Meta values that mean yes, lower-cased. */
    private const TRUTHY = ['yes', 'y', '1', 'true', 'on'];

    /**
     * Whether the product needs a dealer: its FFL or SOT flag, its parent's when it has none, then FFL Checkout's filters.
     *
     * @param int $productId The product or variation the line sold.
     *
     * @return bool True when the line goes to a dealer.
     */
    public static function needsDealer(int $productId): bool {

        $product = wc_get_product($productId);

        if (!$product instanceof WC_Product) {
            return false;
        }

        $requiresSot = (bool) apply_filters('fflmonkey_checkout_product_requires_sot', self::flag($product, '_fflmonkey_requires_sot'), $product);
        $requiresFfl = self::flag($product, '_fflmonkey_requires_ffl') || $requiresSot;

        return (bool) apply_filters('fflmonkey_checkout_product_requires_ffl', $requiresFfl, $product);
    }

    /**
     * A yes-or-no product flag, read from the parent when the product carries none.
     *
     * @param WC_Product $product The product or variation.
     * @param string $metaKey The meta key.
     *
     * @return bool True for a yes.
     */
    private static function flag(WC_Product $product, string $metaKey): bool {

        $value = $product->get_meta($metaKey, true);

        if (($value === '' || $value === null) && $product->get_parent_id() > 0) {
            $parent = wc_get_product($product->get_parent_id());
            $value  = $parent instanceof WC_Product ? $parent->get_meta($metaKey, true) : $value;
        }

        if (is_bool($value)) {
            return $value;
        }

        return is_scalar($value) && in_array(strtolower(trim((string) $value)), self::TRUTHY, true);
    }
}
