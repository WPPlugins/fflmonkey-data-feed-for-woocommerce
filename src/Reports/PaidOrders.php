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

namespace Fflmonkey\Feed\Reports;

use WC_Order;
use Generator;
use DateTimeZone;
use DateTimeImmutable;

/**
 * The store's paid orders, read a page at a time.
 */
final class PaidOrders {

    private const PAGE_SIZE = 200;

    /**
     * Yields every paid order created in a range, read in pages of 200.
     *
     * @param DateTimeImmutable $start The first moment of the range.
     * @param DateTimeImmutable $end The last moment of the range.
     *
     * @return Generator<int, WC_Order> The orders, oldest id first.
     */
    public function createdBetween(DateTimeImmutable $start, DateTimeImmutable $end): Generator {

        for ($page = 1; ; $page++) {
            $orders = wc_get_orders([
                'type'         => 'shop_order',
                'status'       => wc_get_is_paid_statuses(),
                'date_created' => $start->getTimestamp() . '...' . $end->getTimestamp(),
                'limit'        => self::PAGE_SIZE,
                'paged'        => $page,
                'orderby'      => 'ID',
                'order'        => 'ASC',
                'return'       => 'objects',
            ]);

            if (!is_array($orders) || $orders === []) {
                return;
            }

            foreach ($orders as $order) {
                if ($order instanceof WC_Order) {
                    yield $order;
                }
            }

            if (count($orders) < self::PAGE_SIZE) {
                return;
            }
        }
    }

    /**
     * Finds the month of the store's first paid order, ours or not.
     *
     * @param DateTimeZone $timezone The site's time zone.
     *
     * @return string|null The month, as 2026-10, or null when the store has no paid order.
     */
    public function firstMonth(DateTimeZone $timezone): ?string {

        $orders = wc_get_orders([
            'type'    => 'shop_order',
            'status'  => wc_get_is_paid_statuses(),
            'limit'   => 1,
            'orderby' => 'date',
            'order'   => 'ASC',
            'return'  => 'objects',
        ]);

        if (!is_array($orders) || !isset($orders[0]) || !$orders[0] instanceof WC_Order) {
            return null;
        }

        $createdAt = $orders[0]->get_date_created();

        if (!$createdAt) {
            return null;
        }

        return $createdAt->setTimezone($timezone)->format('Y-m');
    }
}
