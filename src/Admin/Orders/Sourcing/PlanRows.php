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
 * The backend's sourcing plan as rows the box prints: the answer, one row per item with its distributors, and how it ships. Pure.
 */
final class PlanRows {

    /**
     * Builds the rows.
     *
     * @param array<string,mixed> $response The backend's answer.
     * @param array{destinations: list<array{key: string, kind: string, state: string|null}>, pins?: list<array{line: string, distributor: string}>} $request The body that was sent.
     * @param array{lines: array<string,array{name: string, image: string, total: string}>, shipping_total: string, is_usd: bool, cities: array{dealer: string|null, buyer: string|null}} $facts The order's own facts.
     *
     * @return array{quoted_at: string, is_pinned: bool, is_pin_ignored: bool, answer: array<string,mixed>|null, lines: list<array<string,mixed>>, ships: array<string,mixed>|null} The rows.
     */
    public static function build(array $response, array $request, array $facts): array {

        $destinations = self::destinations($request['destinations'], $facts['cities']);
        $plan         = is_array($response['plan'] ?? null) ? $response['plan'] : null;
        $isPinned     = ($request['pins'] ?? []) !== [];
        $lines        = ItemRows::lines(self::rows($response['lines'] ?? []), $destinations, $facts['lines'], ShipmentRows::lineCosts($plan));

        return [
            'quoted_at'      => is_string($response['quoted_at'] ?? null) ? $response['quoted_at'] : '',
            'is_pinned'      => $isPinned,
            'is_pin_ignored' => in_array(true, array_column($lines, 'is_pin_ignored'), true),
            'answer'         => $plan === null ? null : AnswerRows::build($plan, $response, $facts, $isPinned),
            'lines'          => $lines,
            'ships'          => $plan === null ? null : ShipmentRows::ships($plan, $destinations, array_map(static function (array $line): string {

                return $line['name'];
            }, $facts['lines'])),
        ];
    }

    /**
     * The destinations the request sent, by key, with the town each goes to when the order names it.
     *
     * @param list<array{key: string, kind: string, state: string|null}> $destinations The destinations.
     * @param array{dealer: string|null, buyer: string|null} $cities The dealer's and the buyer's towns.
     *
     * @return array<string,array{kind: string, state: string|null, city: string|null}> The destinations, by key.
     */
    private static function destinations(array $destinations, array $cities): array {

        $byKey = [];

        foreach ($destinations as $destination) {
            $byKey[$destination['key']] = [
                'kind'  => $destination['kind'],
                'state' => $destination['state'],
                'city'  => self::cityOf($destination['kind'], $cities),
            ];
        }

        return $byKey;
    }

    /**
     * The town a destination is in: the dealer's for a dealer, the shipping address's for the buyer.
     *
     * @param string $kind The destination's kind.
     * @param array{dealer: string|null, buyer: string|null} $cities The dealer's and the buyer's towns.
     *
     * @return string|null The town, or null when there is none to name.
     */
    private static function cityOf(string $kind, array $cities): ?string {

        if ($kind === 'dealer') {
            return $cities['dealer'];
        }

        return $kind === 'address' ? $cities['buyer'] : null;
    }

    /**
     * The array rows of a list, dropping anything else.
     *
     * @param mixed $rows The list.
     *
     * @return list<array<string,mixed>> The rows.
     */
    public static function rows($rows): array {

        return is_array($rows) ? array_values(array_filter($rows, 'is_array')) : [];
    }
}
