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
 * The boxes of a sourcing plan as "How it ships" prints them. Pure.
 */
final class ShipmentRows {

    /**
     * How the plan ships: how many boxes, their shipping together, and one row per box.
     *
     * @param array<string,mixed> $plan The plan.
     * @param array<string,array{kind: string, state: string|null, city: string|null}> $destinations The destinations, by key.
     * @param array<string,string> $names Each line's name, by line key.
     *
     * @return array{count: int, shipping: string, unknown: int, rows: list<array<string,mixed>>} The rows.
     */
    public static function ships(array $plan, array $destinations, array $names): array {

        $shipments = PlanRows::rows($plan['shipments'] ?? []);
        $shipping  = (int) Cents::fromDecimal($plan['distributor_shipping'] ?? null) + (int) Cents::fromDecimal($plan['store_shipping'] ?? null);

        return [
            'count'    => count($shipments),
            'shipping' => UsdAmount::format(Cents::toDecimal($shipping)),
            'unknown'  => (int) ($plan['unknown_shipments'] ?? 0),
            'rows'     => array_map(static function (array $shipment) use ($destinations, $names): array {

                return self::row($shipment, $destinations, $names);
            }, $shipments),
        ];
    }

    /**
     * What each line the plan buys from a distributor costs, by line key.
     *
     * @param array<string,mixed>|null $plan The plan, or null when there is none.
     *
     * @return array<string,string> The line's cost, a decimal string, by line key.
     */
    public static function lineCosts(?array $plan): array {

        $costs = [];

        foreach (PlanRows::rows($plan['shipments'] ?? []) as $shipment) {
            if (($shipment['kind'] ?? '') === 'store') {
                continue;
            }

            foreach (PlanRows::rows($shipment['lines'] ?? []) as $line) {
                $costs[(string) ($line['key'] ?? '')] = is_string($line['line_cost'] ?? null) ? $line['line_cost'] : '';
            }
        }

        return $costs;
    }

    /**
     * One box: who sends it, where, what it holds, its charges and its shipping.
     *
     * @param array<string,mixed> $shipment The box.
     * @param array<string,array{kind: string, state: string|null, city: string|null}> $destinations The destinations, by key.
     * @param array<string,string> $names Each line's name, by line key.
     *
     * @return array{is_store: bool, name: string, logo: string, place: array{kind: string, state: string|null, city: string|null}|null, items: list<array{name: string, quantity: int}>, charges: list<string>, amount: string, is_free: bool} The row.
     */
    private static function row(array $shipment, array $destinations, array $names): array {

        $placeKey = $shipment['parcel_destination'] ?? $shipment['destination'] ?? null;

        return [
            'is_store' => ($shipment['kind'] ?? '') === 'store',
            'name'     => is_string($shipment['distributor_name'] ?? null) ? $shipment['distributor_name'] : '',
            'logo'     => is_string($shipment['logo_url'] ?? null) ? $shipment['logo_url'] : '',
            'place'    => ($shipment['ship_to'] ?? '') === 'store' || !is_string($placeKey) ? null : ($destinations[$placeKey] ?? null),
            'items'    => array_map(static function (array $line) use ($names): array {

                return ['name' => $names[(string) ($line['key'] ?? '')] ?? '', 'quantity' => (int) ($line['quantity'] ?? 0)];
            }, PlanRows::rows($shipment['lines'] ?? [])),
            'charges' => array_values(array_filter(array_map(static function (array $charge): string {

                return is_string($charge['label'] ?? null) ? $charge['label'] : '';
            }, PlanRows::rows($shipment['charges'] ?? [])))),
            'amount'  => UsdAmount::format($shipment['shipping'] ?? null),
            'is_free' => Cents::fromDecimal($shipment['shipping'] ?? null) === 0,
        ];
    }
}
