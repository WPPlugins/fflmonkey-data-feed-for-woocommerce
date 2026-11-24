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

/**
 * Keeps the `product_visibility` terms in step with stock status and post status, which WooCommerce's catalog queries read.
 */
final class VisibilityTerms {

    /**
     * Adds and removes only the terms a real transition changes, a draft marked for the restore counting as going on sale; `featured` and `rated-N` are left alone.
     *
     * @param PendingWrite $write The product.
     *
     * @return void
     */
    public function sync(PendingWrite $write): void {

        $projection = $write->projection;
        $postId     = $write->postId();

        $add    = [];
        $remove = [];

        if ($write->stockStatusChanges()) {
            if ($projection->stockStatus() === 'outofstock') {
                $add[] = 'outofstock';
            } else {
                $remove[] = 'outofstock';
            }
        }

        if ($write->postStatusChanges() || $write->addsHiddenMark()) {
            if ($projection->isVisible) {
                $remove[] = 'exclude-from-catalog';
                $remove[] = 'exclude-from-search';
            } else {
                $add[] = 'exclude-from-catalog';
                $add[] = 'exclude-from-search';
            }
        }

        if ($add === [] && $remove === []) {
            return;
        }

        if ($remove !== []) {
            wp_remove_object_terms($postId, $remove, 'product_visibility');
        }

        if ($add !== []) {
            wp_set_object_terms($postId, $add, 'product_visibility', true);
        }

        do_action(
            'woocommerce_product_set_visibility',
            $postId,
            $projection->isVisible ? 'visible' : 'hidden'
        );
    }
}
