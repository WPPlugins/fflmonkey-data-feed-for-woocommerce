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

namespace Fflmonkey\Feed\Catalog\FastLane;

use WC_Product;

/**
 * WooCommerce's stock hooks, fired after a fast-lane write so notifiers and bridges still hear the change.
 */
final class StockHooks {

    /**
     * Fires the stock hooks for what changed, hydrating the product only when something listens.
     *
     * @param PendingWrite $write The product.
     *
     * @return void
     */
    public function fire(PendingWrite $write): void {

        $quantityChanged = $write->quantityChanges();
        $statusChanged   = $write->stockStatusChanges();

        if ($quantityChanged) {
            do_action('woocommerce_updated_product_stock', $write->postId());
        }

        if (!$quantityChanged && !$statusChanged) {
            return;
        }

        $isVariation = $write->state->postType === 'product_variation';
        $stockHook   = $isVariation ? 'woocommerce_variation_set_stock' : 'woocommerce_product_set_stock';
        $statusHook  = $isVariation
            ? 'woocommerce_variation_set_stock_status'
            : 'woocommerce_product_set_stock_status';

        $wantsQuantity = $quantityChanged && has_action($stockHook);
        $wantsStatus   = $statusChanged && has_action($statusHook);

        if (!$wantsQuantity && !$wantsStatus) {
            return;
        }

        $product = wc_get_product($write->postId());

        if (!$product instanceof WC_Product) {
            return;
        }

        if ($wantsQuantity) {
            // WooCommerce's own hook, re-fired because the fast lane bypasses save_post.
            // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound
            do_action($stockHook, $product);
        }

        if ($wantsStatus) {
            // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound
            do_action($statusHook, $write->postId(), $write->projection->stockStatus(), $product);
        }
    }
}
