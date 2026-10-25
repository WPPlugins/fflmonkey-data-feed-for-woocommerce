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
 * What the sourcing box says about the plan as a whole: how it compares with the cheapest way, and how it ships.
 */
final class AnswerWords {

    /**
     * The line under the total: the cheapest way and what it saves, or how much more this way costs.
     *
     * @param array{verdict: string, more: string, savings: string, unknown_shipments: int} $answer The answer rows.
     *
     * @return string The words.
     */
    public static function verdict(array $answer): string {

        if ($answer['verdict'] === AnswerRows::UNPRICED) {
            return __('Not the cheapest way: a rate that is not published is left out of this total.', 'fflmonkey-data-feed-for-woocommerce');
        }

        if ($answer['verdict'] === AnswerRows::MORE) {
            return $answer['unknown_shipments'] > 0
                /* translators: %s: how much more, in dollars. */
                ? sprintf(__('Costs %s more than the cheapest way, plus a rate that is not published.', 'fflmonkey-data-feed-for-woocommerce'), $answer['more'])
                /* translators: %s: how much more, in dollars. */
                : sprintf(__('Costs %s more than the cheapest way.', 'fflmonkey-data-feed-for-woocommerce'), $answer['more']);
        }

        return self::cheapest($answer);
    }

    /**
     * The line saying a distributor the shop manager chose could not be kept.
     *
     * @return string The words.
     */
    public static function pinIgnored(): string {

        return __('A distributor you chose can no longer fill its item, so the plan buys that item elsewhere.', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * Whether the verdict says the plan is not the cheapest way, so the box offers to go back to it.
     *
     * @param array{verdict: string} $answer The answer rows.
     *
     * @return bool True when it costs more.
     */
    public static function isOff(array $answer): bool {

        return $answer['verdict'] !== AnswerRows::CHEAPEST;
    }

    /**
     * "How it ships": how many boxes and their shipping together.
     *
     * @param array{count: int, shipping: string, unknown: int} $ships The ships rows.
     *
     * @return string The words.
     */
    public static function shipsSummary(array $ships): string {

        /* translators: 1: how many shipments, 2: their shipping together, in dollars. */
        $summary = sprintf(_n('How it ships: %1$d shipment, %2$s', 'How it ships: %1$d shipments, %2$s', $ships['count'], 'fflmonkey-data-feed-for-woocommerce'), $ships['count'], $ships['shipping']);

        if ($ships['unknown'] <= 0) {
            return $summary;
        }

        /* translators: 1: how it ships, 2: how many rates are not published. */
        return sprintf(_n('%1$s, %2$d rate not published', '%1$s, %2$d rates not published', $ships['unknown'], 'fflmonkey-data-feed-for-woocommerce'), $summary, $ships['unknown']);
    }

    /**
     * Who sends a box and where: "Orion FFL Sales ships to the buyer in Tampa, FL".
     *
     * @param array{is_store: bool, name: string, place: array{kind: string, state: string|null, city: string|null}|null} $row The box.
     *
     * @return string The words.
     */
    public static function shipsWho(array $row): string {

        $place = $row['place'] === null ? __('your store', 'fflmonkey-data-feed-for-woocommerce') : PlanWords::place($row['place']);

        if ($row['is_store']) {
            /* translators: %s: where the parcel goes. */
            return sprintf(__('Your store ships to %s', 'fflmonkey-data-feed-for-woocommerce'), $place);
        }

        /* translators: 1: a distributor's name, 2: where the parcel goes. */
        return sprintf(__('%1$s ships to %2$s', 'fflmonkey-data-feed-for-woocommerce'), $row['name'], $place);
    }

    /**
     * What a box holds: "4 × Federal .40 S&W and Viridian RFX44".
     *
     * @param list<array{name: string, quantity: int}> $items The box's lines.
     *
     * @return string The words.
     */
    public static function items(array $items): string {

        $words = array_map(static function (array $item): string {

            /* translators: 1: how many, 2: the item's name. */
            return $item['quantity'] > 1 ? sprintf(__('%1$d × %2$s', 'fflmonkey-data-feed-for-woocommerce'), $item['quantity'], $item['name']) : $item['name'];
        }, $items);

        if (count($words) < 2) {
            return implode('', $words);
        }

        $last = array_pop($words);

        /* translators: 1: a list of items, 2: the last item. */
        return sprintf(__('%1$s and %2$s', 'fflmonkey-data-feed-for-woocommerce'), implode(', ', $words), $last);
    }

    /**
     * A box's shipping: the dollars, Free, or Not published.
     *
     * @param array{amount: string, is_free: bool} $row The box.
     *
     * @return string The words.
     */
    public static function shipsAmount(array $row): string {

        if ($row['amount'] === '') {
            return __('Not published', 'fflmonkey-data-feed-for-woocommerce');
        }

        return $row['is_free'] ? __('Free', 'fflmonkey-data-feed-for-woocommerce') : $row['amount'];
    }

    /**
     * The cheapest way's line, with what it saves when that is known, and the rates its total leaves out.
     *
     * @param array{savings: string, unknown_shipments: int} $answer The answer rows.
     *
     * @return string The words.
     */
    private static function cheapest(array $answer): string {

        $words = $answer['savings'] === ''
            ? __('The cheapest way to buy this order.', 'fflmonkey-data-feed-for-woocommerce')
            /* translators: %s: what it saves, in dollars. */
            : sprintf(__('The cheapest way to buy this order, %s less than buying each item at its lowest price.', 'fflmonkey-data-feed-for-woocommerce'), $answer['savings']);

        if ($answer['unknown_shipments'] <= 0) {
            return $words;
        }

        /* translators: 1: the line before, 2: how many rates are not published. */
        return sprintf(_n('%1$s %2$d rate is not published and is not in the total.', '%1$s %2$d rates are not published and are not in the total.', $answer['unknown_shipments'], 'fflmonkey-data-feed-for-woocommerce'), $words, $answer['unknown_shipments']);
    }
}
