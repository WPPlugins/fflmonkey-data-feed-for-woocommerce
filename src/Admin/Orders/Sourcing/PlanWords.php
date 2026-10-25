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
 * What the sourcing box calls the places parcels go, each item and each distributor's option.
 */
final class PlanWords {

    /**
     * Where a parcel goes, in full: "the dealer in Tampa, FL".
     *
     * @param array{kind: string, state: string|null, city?: string|null}|null $destination The destination, or null when unknown.
     *
     * @return string The words.
     */
    public static function place(?array $destination): string {

        $kind = $destination['kind'] ?? '';

        if ($kind === 'store') {
            return __('your store, where the buyer collects', 'fflmonkey-data-feed-for-woocommerce');
        }

        if ($kind === 'pending') {
            return __('a dealer the buyer has not chosen yet', 'fflmonkey-data-feed-for-woocommerce');
        }

        return $kind === 'dealer' ? self::dealer($destination) : self::buyer($destination);
    }

    /**
     * Where a parcel goes, in short: "the dealer", "the buyer" or "your store".
     *
     * @param array{kind: string}|null $destination The destination, or null when unknown.
     *
     * @return string The words.
     */
    public static function placeShort(?array $destination): string {

        switch ($destination['kind'] ?? '') {
            case 'dealer':
            case 'pending':
                return __('the dealer', 'fflmonkey-data-feed-for-woocommerce');
            case 'store':
                return __('your store', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('the buyer', 'fflmonkey-data-feed-for-woocommerce');
        }
    }

    /**
     * How many and where an item goes, in grey under its name.
     *
     * @param array{quantity: int, destination: array{kind: string, state: string|null, city: string|null}|null, in_house_stock: int} $line The line row.
     *
     * @return string The words.
     */
    public static function lineFacts(array $line): string {

        /* translators: 1: how many, 2: where they go, such as "the dealer in Tampa, FL". */
        $facts = sprintf(__('%1$d × · goes to %2$s', 'fflmonkey-data-feed-for-woocommerce'), $line['quantity'], self::place($line['destination']));

        if ($line['in_house_stock'] <= 0) {
            return $facts;
        }

        /* translators: 1: how many and where they go, 2: units the store holds itself. */
        return sprintf(__('%1$s · %2$d in your own stock', 'fflmonkey-data-feed-for-woocommerce'), $facts, $line['in_house_stock']);
    }

    /**
     * Under the chosen distributor: how many others could fill the line.
     *
     * @param array{is_choosable: bool, others: int} $line The line row.
     *
     * @return string The words.
     */
    public static function others(array $line): string {

        if (!$line['is_choosable']) {
            return __('The only distributor with it', 'fflmonkey-data-feed-for-woocommerce');
        }

        /* translators: %d: how many other distributors could fill the line. */
        return sprintf(_n('%d other distributor', '%d other distributors', $line['others'], 'fflmonkey-data-feed-for-woocommerce'), $line['others']);
    }

    /**
     * How the chosen distributor sends the line, in a word or two.
     *
     * @param string $route The route.
     *
     * @return string The words.
     */
    public static function routeShort(string $route): string {

        if ($route === 'direct') {
            return __('drop-ships', 'fflmonkey-data-feed-for-woocommerce');
        }

        return $route === 'to_store' ? __('to your store', 'fflmonkey-data-feed-for-woocommerce') : __('via your store', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * Why the plan does not buy a line.
     *
     * @param string $status ItemRows' status.
     *
     * @return string The words; empty for a line the plan buys.
     */
    public static function status(string $status): string {

        switch ($status) {
            case ItemRows::UNKNOWN_PRODUCT:
                return __('This product is no longer in the catalogue.', 'fflmonkey-data-feed-for-woocommerce');
            case ItemRows::NOT_CARRIED:
                return __('None of your selected distributors carries this item.', 'fflmonkey-data-feed-for-woocommerce');
            case ItemRows::NO_CARRIER:
                return __('No selected distributor can fill this line today.', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return '';
        }
    }

    /**
     * The heading over a line's distributors.
     *
     * @param string $name The item's name.
     *
     * @return string The words.
     */
    public static function legend(string $name): string {

        /* translators: %s: the item's name. */
        return sprintf(__('Buy the %s from', 'fflmonkey-data-feed-for-woocommerce'), $name);
    }

    /**
     * The dealer, with the town and state the order names.
     *
     * @param array{state: string|null, city?: string|null}|null $destination The destination.
     *
     * @return string The words.
     */
    private static function dealer(?array $destination): string {

        $state = $destination['state'] ?? null;
        $city  = $destination['city'] ?? null;

        if ($state !== null && $city !== null) {
            /* translators: 1: a town, 2: a two-letter US state. */
            return sprintf(__('the dealer in %1$s, %2$s', 'fflmonkey-data-feed-for-woocommerce'), $city, $state);
        }

        /* translators: %s: a two-letter US state. */
        return $state === null ? __('the dealer', 'fflmonkey-data-feed-for-woocommerce') : sprintf(__('the dealer in %s', 'fflmonkey-data-feed-for-woocommerce'), $state);
    }

    /**
     * The buyer, at the town and state of the order's shipping address.
     *
     * @param array{state: string|null, city?: string|null}|null $destination The destination.
     *
     * @return string The words.
     */
    private static function buyer(?array $destination): string {

        $state = $destination['state'] ?? null;
        $city  = $destination['city'] ?? null;

        if ($state !== null && $city !== null) {
            /* translators: 1: a town, 2: a two-letter US state. */
            return sprintf(__('the buyer in %1$s, %2$s', 'fflmonkey-data-feed-for-woocommerce'), $city, $state);
        }

        /* translators: %s: a two-letter US state. */
        return $state === null ? __('the buyer', 'fflmonkey-data-feed-for-woocommerce') : sprintf(__('the buyer in %s', 'fflmonkey-data-feed-for-woocommerce'), $state);
    }
}
