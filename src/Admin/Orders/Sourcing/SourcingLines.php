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

use WC_Order;
use WC_Order_Item_Product;
use Fflmonkey\Feed\Admin\Orders\OrderLines;

/**
 * The order's catalogue lines as the plan asks about them.
 */
final class SourcingLines {

    /**
     * Each line whose product came from the catalogue.
     *
     * @param WC_Order $order The order.
     *
     * @return list<array{key: string, canonical_id: int, quantity: int, needs_dealer: bool, name: string, image: string, total: string}> The lines, in order.
     */
    public static function fromOrder(WC_Order $order): array {

        $lines = [];

        foreach ($order->get_items() as $itemId => $item) {
            if (!$item instanceof WC_Order_Item_Product) {
                continue;
            }

            $productId   = OrderLines::syncedProductId($item);
            $canonicalId = $productId === 0 ? 0 : (int) get_post_meta($productId, '_fflmonkey_canonical_id', true);

            if ($canonicalId <= 0 || (int) $item->get_quantity() <= 0) {
                continue;
            }

            $lines[] = [
                'key'          => (string) $itemId,
                'canonical_id' => $canonicalId,
                'quantity'     => (int) $item->get_quantity(),
                'needs_dealer' => DealerLines::needsDealer((int) ($item->get_variation_id() ?: $item->get_product_id())),
                'name'         => $item->get_name(),
                'image'        => self::image($item),
                'total'        => self::amount($item->get_total()),
            ];
        }

        return $lines;
    }

    /**
     * A stored amount at two decimals, by string arithmetic. A float WooCommerce holds in memory is first written out
     * the way WooCommerce writes it.
     *
     * @param mixed $amount The amount.
     *
     * @return string The amount, two decimals; empty when it is not a decimal.
     */
    public static function amount($amount): string {

        return Cents::twoPlaces(is_float($amount) ? wc_format_decimal($amount) : $amount);
    }

    /**
     * The line's product photo, small: the variation's, else its parent's, else WooCommerce's placeholder.
     *
     * @param WC_Order_Item_Product $item The line.
     *
     * @return string The image's URL.
     */
    private static function image(WC_Order_Item_Product $item): string {

        $product = $item->get_product();
        $imageId = $product ? (int) $product->get_image_id() : 0;
        $url     = $imageId > 0 ? wp_get_attachment_image_url($imageId, 'thumbnail') : false;

        return is_string($url) && $url !== '' ? $url : (string) wc_placeholder_img_src('thumbnail');
    }
}
