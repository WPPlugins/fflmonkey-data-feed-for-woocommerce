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
 * The body of the sourcing plan request: each line, where it goes, and the distributor the shop manager chose for it. Pure.
 */
final class PlanRequest {

    public const DEALER = 'dealer';
    public const BUYER  = 'buyer';

    /** FFL Checkout's options that send the firearm to a dealer. */
    private const DEALER_OPTIONS = ['pick', 'upload'];

    /** FFL Checkout's option for collection at the store's own counter. */
    private const STORE_OPTION = 'store';

    /**
     * Builds the body.
     *
     * @param list<array{key: string, canonical_id: int, quantity: int, needs_dealer: bool}> $lines The order's catalogue lines.
     * @param array{dealer_option: string|null, dealer_state: string|null, address_state: string|null, is_pickup: bool, store_state: string|null} $shipTo Where its parcels go.
     * @param array<string,string> $pins The distributor's slug the shop manager chose, by line key; empty for the cheapest way.
     *
     * @return array{store_state: string|null, destinations: list<array{key: string, kind: string, state: string|null}>, lines: list<array{key: string, product_id: int, quantity: int, destination: string}>, pins?: list<array{line: string, distributor: string}>} The body.
     */
    public static function build(array $lines, array $shipTo, array $pins = []): array {

        $destinations = [];
        $body         = [];

        foreach ($lines as $line) {
            $key = self::destinationKey($line['needs_dealer'], $shipTo);

            $destinations[$key] = $key === self::DEALER ? self::dealer($shipTo) : self::buyer($shipTo);
            $body[]             = [
                'key'         => $line['key'],
                'product_id'  => $line['canonical_id'],
                'quantity'    => $line['quantity'],
                'destination' => $key,
            ];
        }

        $request = [
            'store_state'  => $shipTo['store_state'],
            'destinations' => array_values($destinations),
            'lines'        => $body,
        ];

        if ($pins !== []) {
            $request['pins'] = PlanPins::forRequest($pins);
        }

        return $request;
    }

    /**
     * Which destination a line goes to: a line that needs a dealer goes to the dealer, a pending one when none is recorded, unless the buyer collects at the store; every other line to the buyer's. A line that needs a dealer never goes to the shipping address.
     *
     * @param bool $needsDealer Whether the line needs a dealer.
     * @param array{dealer_option: string|null, is_pickup: bool} $shipTo Where the parcels go.
     *
     * @return string DEALER or BUYER.
     */
    private static function destinationKey(bool $needsDealer, array $shipTo): string {

        if (!$needsDealer) {
            return self::BUYER;
        }

        if ($shipTo['dealer_option'] !== null) {
            return self::DEALER;
        }

        return $shipTo['is_pickup'] ? self::BUYER : self::DEALER;
    }

    /**
     * The dealer parcel's destination.
     *
     * @param array{dealer_option: string|null, dealer_state: string|null, store_state: string|null} $shipTo Where the parcels go.
     *
     * @return array{key: string, kind: string, state: string|null} The destination.
     */
    private static function dealer(array $shipTo): array {

        if ($shipTo['dealer_option'] === self::STORE_OPTION) {
            return ['key' => self::DEALER, 'kind' => 'store', 'state' => $shipTo['store_state']];
        }

        if (in_array($shipTo['dealer_option'], self::DEALER_OPTIONS, true) && $shipTo['dealer_state'] !== null) {
            return ['key' => self::DEALER, 'kind' => 'dealer', 'state' => $shipTo['dealer_state']];
        }

        return ['key' => self::DEALER, 'kind' => 'pending', 'state' => null];
    }

    /**
     * The buyer parcel's destination: the shipping address, or the store when the buyer collects.
     *
     * @param array{address_state: string|null, is_pickup: bool, store_state: string|null} $shipTo Where the parcels go.
     *
     * @return array{key: string, kind: string, state: string|null} The destination.
     */
    private static function buyer(array $shipTo): array {

        if ($shipTo['is_pickup']) {
            return ['key' => self::BUYER, 'kind' => 'store', 'state' => $shipTo['store_state']];
        }

        return ['key' => self::BUYER, 'kind' => 'address', 'state' => $shipTo['address_state']];
    }
}
