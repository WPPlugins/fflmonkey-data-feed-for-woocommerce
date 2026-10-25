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

/**
 * What the sourcing box shows about the order itself: each line's name, photo and total, the shipping the buyer paid, and the towns its parcels go to.
 */
final class OrderFacts {

    /**
     * The facts.
     *
     * @param WC_Order $order The order.
     * @param list<array{key: string, name: string, image: string, total: string}> $lines Its catalogue lines.
     * @param array{dealer_city: string|null, address_city: string|null} $shipTo Where its parcels go.
     *
     * @return array{lines: array<string,array{name: string, image: string, total: string}>, shipping_total: string, is_usd: bool, cities: array{dealer: string|null, buyer: string|null}} The facts.
     */
    public static function read(WC_Order $order, array $lines, array $shipTo): array {

        $byKey = [];

        foreach ($lines as $line) {
            $byKey[$line['key']] = ['name' => $line['name'], 'image' => $line['image'], 'total' => $line['total']];
        }

        return [
            'lines'          => $byKey,
            'shipping_total' => SourcingLines::amount($order->get_shipping_total()),
            'is_usd'         => $order->get_currency() === 'USD',
            'cities'         => ['dealer' => $shipTo['dealer_city'], 'buyer' => $shipTo['address_city']],
        ];
    }
}
