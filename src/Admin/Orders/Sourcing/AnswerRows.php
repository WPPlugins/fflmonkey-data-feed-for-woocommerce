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
 * The answer the box opens on: the plan's total with shipping, what the store keeps, and how it compares with the cheapest way. Pure.
 */
final class AnswerRows {

    /** The plan is the cheapest way to buy the order. */
    public const CHEAPEST = 'cheapest';

    /** The plan costs more than the cheapest way, by an amount. */
    public const MORE = 'more';

    /** The plan leaves out a rate the cheapest way does not, so how much more it costs cannot be said. */
    public const UNPRICED = 'unpriced';

    /**
     * The answer's rows.
     *
     * @param array<string,mixed> $plan The plan the backend answered.
     * @param array<string,mixed> $response The whole answer, for the saving and the cheapest way.
     * @param array{lines: array<string,array{total: string}>, shipping_total: string, is_usd: bool} $facts The order's own facts.
     * @param bool $isPinned Whether the shop manager chose a distributor for a line.
     *
     * @return array{total: string, keep: string, verdict: string, more: string, savings: string, unknown_shipments: int} The rows.
     */
    public static function build(array $plan, array $response, array $facts, bool $isPinned): array {

        $cheapest = is_array($response['cheapest_plan'] ?? null) ? $response['cheapest_plan'] : null;
        $more     = $cheapest === null ? 0 : (int) Cents::fromDecimal($plan['total'] ?? null) - (int) Cents::fromDecimal($cheapest['total'] ?? null);

        return [
            'total'             => UsdAmount::format($plan['total'] ?? null),
            'keep'              => self::keep($plan, $facts),
            'verdict'           => self::verdict($plan, $cheapest, $isPinned, $more),
            'more'              => $more > 0 ? UsdAmount::format(Cents::toDecimal($more)) : '',
            'savings'           => UsdAmount::format($response['savings'] ?? null),
            'unknown_shipments' => (int) ($plan['unknown_shipments'] ?? 0),
        ];
    }

    /**
     * How the plan compares with the cheapest way.
     *
     * @param array<string,mixed> $plan The plan.
     * @param array<string,mixed>|null $cheapest The cheapest way's totals, or null when the backend did not send them.
     * @param bool $isPinned Whether the shop manager chose a distributor for a line.
     * @param int $more How many cents more the plan costs.
     *
     * @return string CHEAPEST, MORE or UNPRICED.
     */
    private static function verdict(array $plan, ?array $cheapest, bool $isPinned, int $more): string {

        if (!$isPinned || $cheapest === null) {
            return self::CHEAPEST;
        }

        $planUnknown     = (int) ($plan['unknown_shipments'] ?? 0);
        $cheapestUnknown = (int) ($cheapest['unknown_shipments'] ?? 0);

        if ($more > 0) {
            return self::MORE;
        }

        return $planUnknown > $cheapestUnknown ? self::UNPRICED : self::CHEAPEST;
    }

    /**
     * What the store keeps: what the buyer paid for the lines the plan buys and for shipping, less the plan's total.
     *
     * @param array<string,mixed> $plan The plan.
     * @param array{lines: array<string,array{total: string}>, shipping_total: string, is_usd: bool} $facts The order's own facts.
     *
     * @return string The dollars, signed; empty when the order is not in dollars or a figure is missing.
     */
    private static function keep(array $plan, array $facts): string {

        $total    = Cents::fromDecimal($plan['total'] ?? null);
        $shipping = Cents::fromDecimal($facts['shipping_total']);

        if (!$facts['is_usd'] || $total === null || $shipping === null) {
            return '';
        }

        $soldFor = $shipping;

        foreach (array_keys(ShipmentRows::lineCosts($plan)) as $lineKey) {
            $lineTotal = Cents::fromDecimal($facts['lines'][$lineKey]['total'] ?? null);

            if ($lineTotal === null) {
                return '';
            }

            $soldFor += $lineTotal;
        }

        return UsdAmount::balance(Cents::toDecimal($soldFor - $total));
    }
}
