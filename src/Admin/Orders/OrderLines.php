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

namespace Fflmonkey\Feed\Admin\Orders;

use WC_Order;
use WC_Order_Item_Product;

/**
 * The lines of an order that came from the catalogue, with what sync knows about each today.
 */
final class OrderLines {

    /**
     * Reads the order's line items whose product carries `_fflmonkey_canonical_id`.
     *
     * @param WC_Order $order The order.
     *
     * @return list<array{name: string, upc: string, source: string, qty: int, cost: string, total: string}> The lines, in order.
     */
    public static function fromOrder(WC_Order $order): array {

        $lines = [];

        foreach ($order->get_items() as $item) {
            if (!$item instanceof WC_Order_Item_Product) {
                continue;
            }

            $productId = self::syncedProductId($item);

            if ($productId === 0) {
                continue;
            }

            $lines[] = self::line($item, $productId, $order->get_currency());
        }

        return $lines;
    }

    /**
     * The lines as the box shows them: "Not known" where the UPC, the source or the cost is unknown, never a zero.
     *
     * @param list<array{name: string, upc: string, source: string, qty: int, cost: string, total: string}> $lines The lines.
     *
     * @return list<array{name: string, upc: string, source: string, qty: int, cost: string, total: string}> The rows.
     */
    public static function forDisplay(array $lines): array {

        $rows    = [];
        $unknown = __('Not known', 'fflmonkey-data-feed-for-woocommerce');

        foreach ($lines as $line) {
            $line['upc']    = $line['upc'] !== '' ? $line['upc'] : $unknown;
            $line['source'] = $line['source'] !== '' ? $line['source'] : $unknown;
            $line['cost']   = $line['cost'] !== '' ? $line['cost'] : $unknown;

            $rows[] = $line;
        }

        return $rows;
    }

    /**
     * Whether every line still carries a cost from sync.
     *
     * @param list<array{cost: string}> $lines The lines.
     *
     * @return bool
     */
    public static function isCostKnown(array $lines): bool {

        foreach ($lines as $line) {
            if ($line['cost'] === '') {
                return false;
            }
        }

        return true;
    }

    /**
     * The product whose sync meta the line reads: the variation, else its parent.
     *
     * @param WC_Order_Item_Product $item The line item.
     *
     * @return int The product id, or 0 when neither came from the catalogue.
     */
    public static function syncedProductId(WC_Order_Item_Product $item): int {

        $productId = $item->get_variation_id() ?: $item->get_product_id();
        $canonical = (string) get_post_meta($productId, '_fflmonkey_canonical_id', true);

        if ($canonical === '' && $item->get_variation_id()) {
            $productId = $item->get_product_id();
            $canonical = (string) get_post_meta($productId, '_fflmonkey_canonical_id', true);
        }

        return $canonical === '' ? 0 : $productId;
    }

    /**
     * One line: the item as sold, and the product's sourcing as it is now.
     *
     * @param WC_Order_Item_Product $item The line item.
     * @param int $productId The product carrying the sync meta.
     * @param string $currency The order's currency, the one the buyer paid in.
     *
     * @return array{name: string, upc: string, source: string, qty: int, cost: string, total: string}
     */
    private static function line(WC_Order_Item_Product $item, int $productId, string $currency): array {

        return [
            'name'   => $item->get_name(),
            'upc'    => (string) get_post_meta($productId, '_fflmonkey_upc', true),
            'source' => (string) get_post_meta($productId, '_fflmonkey_source', true),
            'qty'    => (int) $item->get_quantity(),
            'cost'   => (string) get_post_meta($productId, '_fflmonkey_cost_price', true),
            'total'  => wc_price((float) $item->get_total(), ['currency' => $currency]),
        ];
    }
}
