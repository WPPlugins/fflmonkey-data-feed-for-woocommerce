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

/**
 * What the sourcing box says about each distributor in a line's list: its stock and route, its price, and what choosing it does.
 */
final class OptionWords {

    /**
     * Stock and route, or why it cannot fill the line: "22 in stock · drop-ships to the dealer".
     *
     * @param array{refusal: string, stock: int, route: string, store_only: string, is_unconfirmed: bool} $option The option.
     * @param array{kind: string}|null $destination Where the line goes.
     *
     * @return string The words.
     */
    public static function facts(array $option, ?array $destination): string {

        if ($option['refusal'] !== '') {
            return self::refusal($option['refusal'], $option['stock']);
        }

        /* translators: 1: units in stock, 2: how it ships, such as "drop-ships to the dealer". */
        return sprintf(__('%1$d in stock · %2$s', 'fflmonkey-data-feed-for-woocommerce'), $option['stock'], self::route($option, $destination));
    }

    /**
     * One unit's price, with "each" when there are several.
     *
     * @param array{unit_cost: string, quantity: int} $option The option.
     *
     * @return string The words.
     */
    public static function unitPrice(array $option): string {

        if ($option['unit_cost'] === '' || $option['quantity'] <= 1) {
            return $option['unit_cost'];
        }

        /* translators: %s: what one unit costs. */
        return sprintf(__('%s each', 'fflmonkey-data-feed-for-woocommerce'), $option['unit_cost']);
    }

    /**
     * What choosing an option does to the order.
     *
     * @param array{effect: string, difference: string, is_unpublished: bool} $option The option.
     *
     * @return string The words; empty when there is nothing to say.
     */
    public static function effect(array $option): string {

        switch ($option['effect']) {
            case OptionRows::CHOSEN:
                return __('Chosen', 'fflmonkey-data-feed-for-woocommerce');
            case OptionRows::SAME:
                return $option['is_unpublished'] ? __('Same total + shipping not published', 'fflmonkey-data-feed-for-woocommerce') : __('Same total', 'fflmonkey-data-feed-for-woocommerce');
            case OptionRows::DIFFERENCE:
                /* translators: %s: the change to the order's total, such as +$6.80. */
                return $option['is_unpublished'] ? sprintf(__('%s + shipping not published', 'fflmonkey-data-feed-for-woocommerce'), $option['difference']) : $option['difference'];
            default:
                return '';
        }
    }

    /**
     * How the line would travel from this distributor.
     *
     * @param array{route: string, store_only: string, is_unconfirmed: bool} $option The option.
     * @param array{kind: string}|null $destination Where the line goes.
     *
     * @return string The words.
     */
    private static function route(array $option, ?array $destination): string {

        if ($option['route'] === 'direct') {
            return $option['is_unconfirmed']
                /* translators: %s: where it goes, such as "the dealer". */
                ? sprintf(__('drop-ships to %s (not confirmed for this item)', 'fflmonkey-data-feed-for-woocommerce'), PlanWords::placeShort($destination))
                /* translators: %s: where it goes, such as "the dealer". */
                : sprintf(__('drop-ships to %s', 'fflmonkey-data-feed-for-woocommerce'), PlanWords::placeShort($destination));
        }

        if ($option['route'] === 'to_store') {
            return __('to your store', 'fflmonkey-data-feed-for-woocommerce');
        }

        switch ($option['store_only']) {
            case OptionRows::NO_PROGRAM:
                return __('via your store (no drop-ship program)', 'fflmonkey-data-feed-for-woocommerce');
            case OptionRows::BLOCKED:
                return __('via your store (drop-ship blocked on this item)', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('via your store', 'fflmonkey-data-feed-for-woocommerce');
        }
    }

    /**
     * Why a distributor cannot fill a line.
     *
     * @param string $refusal The backend's reason.
     * @param int $stock What it has in stock.
     *
     * @return string The reason.
     */
    private static function refusal(string $refusal, int $stock): string {

        switch ($refusal) {
            case 'short_stock':
                /* translators: %d: units in stock. */
                return $stock <= 0 ? __('Out of stock', 'fflmonkey-data-feed-for-woocommerce') : sprintf(__('Only %d in stock', 'fflmonkey-data-feed-for-woocommerce'), $stock);
            case 'no_cost':
                return __('No cost in the feed', 'fflmonkey-data-feed-for-woocommerce');
            case 'state_restricted':
                return __('Will not ship to this state', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('Cannot fill this line', 'fflmonkey-data-feed-for-woocommerce');
        }
    }
}
