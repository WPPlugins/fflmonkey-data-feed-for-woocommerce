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

namespace Fflmonkey\Feed\Admin\ProductBoxes;

/**
 * The words after "Your price:" on the Distributors tab: what set the price, or why the product is not in the store.
 */
final class PriceSentence {

    /**
     * What set the price, after the amount.
     *
     * @param array<string,string> $price The price SourcesRows built.
     *
     * @return string The sentence's end, or an empty string when there is nothing to add.
     */
    public static function reason(array $price): string {

        $source = $price['source'] ?? '';

        switch ($price['kind']) {
            case 'rule':
                /* translators: 1: a distributor's name, 2: the name of the merchant's pricing rule. */
                return sprintf(__('from %1$s, through your pricing rule "%2$s".', 'fflmonkey-data-feed-for-woocommerce'), $source, $price['rule'] ?? '');
            case 'default_margin':
                /* translators: 1: a distributor's name, 2: a percentage, without the % sign. */
                return sprintf(__('%1$s\'s cost plus your markup of %2$s%%.', 'fflmonkey-data-feed-for-woocommerce'), $source, $price['margin'] ?? '');
            case 'at_cost':
                /* translators: %s: a distributor's name. */
                return sprintf(__('%s\'s cost, with no margin.', 'fflmonkey-data-feed-for-woocommerce'), $source);
            case 'own_stock':
                return __('the price you entered for your own stock.', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return '';
        }
    }

    /**
     * Why a product is not in the store, or has no price yet.
     *
     * @param array<string,string> $price The price SourcesRows built.
     *
     * @return string The sentence.
     */
    public static function notSelling(array $price): string {

        if ($price['kind'] === 'unpriced') {
            return __('FFL Monkey has not priced this product for your store yet.', 'fflmonkey-data-feed-for-woocommerce');
        }

        switch ($price['why_hidden'] ?? '') {
            case 'restricted':
                return __('Not in your store: one of your restrictions blocks every source.', 'fflmonkey-data-feed-for-woocommerce');
            case 'no_price':
                return __('Not in your store: a distributor holding stock sent no wholesale price.', 'fflmonkey-data-feed-for-woocommerce');
            case 'not_published':
                return __('Not in your store: FFL Monkey retired it from the catalog.', 'fflmonkey-data-feed-for-woocommerce');
            case 'no_image':
                return __('Not on your website: it has no picture yet. It is added by itself when one arrives.', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('Not in your store: none of your distributors has it in stock.', 'fflmonkey-data-feed-for-woocommerce');
        }
    }
}
