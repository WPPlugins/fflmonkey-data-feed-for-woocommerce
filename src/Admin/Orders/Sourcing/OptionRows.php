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
 * A line's distributors as the radio list it opens: each one's price, stock, route and what choosing it does to the total, the best first and the ones that cannot fill it last. Pure.
 */
final class OptionRows {

    /** The option the plan uses. */
    public const CHOSEN = 'chosen';

    /** Choosing it leaves the total as it is. */
    public const SAME = 'same';

    /** Choosing it changes the total by `difference`. */
    public const DIFFERENCE = 'difference';

    /** Nothing to say: it cannot fill the line, or the order was too large to price it. */
    public const NONE = 'none';

    /** Through the store because the distributor offers no drop-ship. */
    public const NO_PROGRAM = 'no_program';

    /** Through the store because the distributor will not drop-ship this item. */
    public const BLOCKED = 'blocked';

    /**
     * The options, sorted.
     *
     * @param list<array<string,mixed>> $carriers The line's carriers, as the backend lists them.
     * @param int $quantity How many the line holds.
     *
     * @return list<array<string,mixed>> The options.
     */
    public static function options(array $carriers, int $quantity): array {

        $options = [];

        foreach ($carriers as $index => $carrier) {
            $options[] = self::option($carrier, $quantity) + ['order' => $index];
        }

        usort($options, [self::class, 'compare']);

        return array_map(static function (array $option): array {

            unset($option['rank'], $option['order']);

            return $option;
        }, $options);
    }

    /**
     * One option.
     *
     * @param array<string,mixed> $carrier The carrier.
     * @param int $quantity How many the line holds.
     *
     * @return array<string,mixed> The option, with its rank for sorting.
     */
    private static function option(array $carrier, int $quantity): array {

        $ifChosen  = is_array($carrier['if_chosen'] ?? null) ? $carrier['if_chosen'] : null;
        $isCurrent = is_string($carrier['planned_route'] ?? null) && $carrier['planned_route'] !== '';
        $refusal   = is_string($carrier['refusal'] ?? null) ? $carrier['refusal'] : '';
        $route     = self::route($carrier, $ifChosen, $isCurrent);
        $change    = $ifChosen === null ? null : Cents::fromDecimal($ifChosen['difference'] ?? null);
        $unknown   = $ifChosen === null ? 0 : (int) ($ifChosen['unknown_shipments'] ?? 0);

        return [
            'slug'           => is_string($carrier['distributor'] ?? null) ? $carrier['distributor'] : '',
            'name'           => is_string($carrier['distributor_name'] ?? null) ? $carrier['distributor_name'] : '',
            'logo'           => is_string($carrier['logo_url'] ?? null) ? $carrier['logo_url'] : '',
            'unit_cost'      => UsdAmount::format($carrier['cost'] ?? null),
            'quantity'       => $quantity,
            'stock'          => (int) ($carrier['stock'] ?? 0),
            'refusal'        => $refusal,
            'is_current'     => $isCurrent,
            'route'          => $route,
            'store_only'     => $route === 'via_store' ? self::storeOnly($carrier) : '',
            'is_unconfirmed' => $route === 'direct' && ($carrier['drop_ship'] ?? '') === 'unknown',
            'effect'         => self::effect($refusal, $isCurrent, $change),
            'difference'     => $change === null ? '' : UsdAmount::difference(Cents::toDecimal($change)),
            'is_down'        => $change !== null && $change < 0 && $unknown === 0,
            'is_unpublished' => $unknown > 0,
            'rank'           => self::rank($refusal, $ifChosen),
        ];
    }

    /**
     * The route the line takes with this distributor: the plan's, or the one its alternative takes.
     *
     * @param array<string,mixed> $carrier The carrier.
     * @param array<string,mixed>|null $ifChosen What choosing it does, or null.
     * @param bool $isCurrent Whether the plan uses it.
     *
     * @return string The route; empty when it cannot fill the line.
     */
    private static function route(array $carrier, ?array $ifChosen, bool $isCurrent): string {

        if ($isCurrent) {
            return (string) $carrier['planned_route'];
        }

        if ($ifChosen !== null && is_string($ifChosen['route'] ?? null)) {
            return $ifChosen['route'];
        }

        $routes = is_array($carrier['routes'] ?? null) ? $carrier['routes'] : [];

        if (in_array('direct', $routes, true)) {
            return 'direct';
        }

        return is_string($routes[0] ?? null) ? $routes[0] : '';
    }

    /**
     * Why a distributor sends the line through the store.
     *
     * @param array<string,mixed> $carrier The carrier.
     *
     * @return string NO_PROGRAM, BLOCKED, or empty when it could drop-ship and the store is simply cheaper.
     */
    private static function storeOnly(array $carrier): string {

        if (($carrier['drop_ship_program'] ?? '') !== 'offered') {
            return self::NO_PROGRAM;
        }

        return ($carrier['drop_ship'] ?? '') === 'blocked' ? self::BLOCKED : '';
    }

    /**
     * What choosing the option does, in one word.
     *
     * @param string $refusal Why it cannot fill the line, or empty.
     * @param bool $isCurrent Whether the plan uses it.
     * @param int|null $change The change to the total in cents, or null when not priced.
     *
     * @return string CHOSEN, SAME, DIFFERENCE or NONE.
     */
    private static function effect(string $refusal, bool $isCurrent, ?int $change): string {

        if ($refusal !== '' || ($change === null && !$isCurrent)) {
            return self::NONE;
        }

        if ($isCurrent) {
            return self::CHOSEN;
        }

        return $change === 0 ? self::SAME : self::DIFFERENCE;
    }

    /**
     * Where an option sorts: the ones that can fill the line by unpublished rates then total, unpriced ones next, refused ones last.
     *
     * @param string $refusal Why it cannot fill the line, or empty.
     * @param array<string,mixed>|null $ifChosen What choosing it does, or null.
     *
     * @return list<int> The rank, compared element by element.
     */
    private static function rank(string $refusal, ?array $ifChosen): array {

        if ($refusal !== '') {
            return [2, 0, 0];
        }

        if ($ifChosen === null) {
            return [1, 0, 0];
        }

        return [0, (int) ($ifChosen['unknown_shipments'] ?? 0), (int) Cents::fromDecimal($ifChosen['total'] ?? null)];
    }

    /**
     * Orders two options by rank, then as the backend listed them.
     *
     * @param array<string,mixed> $left One option.
     * @param array<string,mixed> $right The other.
     *
     * @return int Negative when the left comes first.
     */
    private static function compare(array $left, array $right): int {

        $byRank = $left['rank'] <=> $right['rank'];

        return $byRank !== 0 ? $byRank : $left['order'] <=> $right['order'];
    }
}
