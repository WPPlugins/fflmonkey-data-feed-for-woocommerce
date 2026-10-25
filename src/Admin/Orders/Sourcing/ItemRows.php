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
 * One row per order line: the item, where it goes, the distributor the plan buys it from, and its other distributors. Pure.
 */
final class ItemRows {

    /** The plan buys the line. */
    public const PLANNED = 'planned';

    /** Selected distributors carry it, and none can fill it today. */
    public const NO_CARRIER = 'no_carrier';

    /** None of the selected distributors carries it. */
    public const NOT_CARRIED = 'not_carried';

    /** The product is no longer in the catalogue. */
    public const UNKNOWN_PRODUCT = 'unknown_product';

    /**
     * The rows.
     *
     * @param list<array<string,mixed>> $lines The answer's lines.
     * @param array<string,array{kind: string, state: string|null, city: string|null}> $destinations The destinations, by key.
     * @param array<string,array{name: string, image: string, total: string}> $orderLines The order's own lines, by key.
     * @param array<string,string> $lineCosts What each line the plan buys costs, by key.
     *
     * @return list<array<string,mixed>> The rows.
     */
    public static function lines(array $lines, array $destinations, array $orderLines, array $lineCosts): array {

        return array_map(static function (array $line) use ($destinations, $orderLines, $lineCosts): array {

            return self::line($line, $destinations, $orderLines, $lineCosts);
        }, $lines);
    }

    /**
     * One line.
     *
     * @param array<string,mixed> $line The answer's line.
     * @param array<string,array{kind: string, state: string|null, city: string|null}> $destinations The destinations, by key.
     * @param array<string,array{name: string, image: string, total: string}> $orderLines The order's own lines, by key.
     * @param array<string,string> $lineCosts What each line the plan buys costs, by key.
     *
     * @return array{key: string, name: string, image: string, quantity: int, destination: array{kind: string, state: string|null, city: string|null}|null, in_house_stock: int, status: string, is_choosable: bool, chosen: array{name: string, logo: string, line_cost: string, route: string}|null, others: int, options: list<array<string,mixed>>, is_pin_ignored: bool} The row.
     */
    private static function line(array $line, array $destinations, array $orderLines, array $lineCosts): array {

        $key      = (string) ($line['key'] ?? '');
        $quantity = (int) ($line['quantity'] ?? 0);
        $carriers = PlanRows::rows($line['carriers'] ?? []);
        $options  = OptionRows::options($carriers, $quantity);
        $chosen   = self::chosen($options, $lineCosts[$key] ?? null);
        $open     = count(array_filter($options, static function (array $option): bool {

            return $option['refusal'] === '';
        }));

        return [
            'key'            => $key,
            'name'           => $orderLines[$key]['name'] ?? (is_string($line['title'] ?? null) ? $line['title'] : ''),
            'image'          => $orderLines[$key]['image'] ?? '',
            'quantity'       => $quantity,
            'destination'    => $destinations[(string) ($line['destination'] ?? '')] ?? null,
            'in_house_stock' => (int) ($line['in_house_stock'] ?? 0),
            'status'         => self::status($line, $carriers, $chosen),
            'is_choosable'   => count($carriers) > 1,
            'chosen'         => $chosen,
            'others'         => $chosen === null ? $open : max(0, $open - 1),
            'options'        => $options,
            'is_pin_ignored' => ($line['pin_ignored'] ?? false) === true,
        ];
    }

    /**
     * The distributor the plan buys the line from.
     *
     * @param list<array<string,mixed>> $options The line's options.
     * @param string|null $lineCost What the line costs from it, a decimal string.
     *
     * @return array{name: string, logo: string, line_cost: string, route: string}|null The distributor; null when the plan does not buy the line.
     */
    private static function chosen(array $options, ?string $lineCost): ?array {

        foreach ($options as $option) {
            if ($option['is_current']) {
                return ['name' => $option['name'], 'logo' => $option['logo'], 'line_cost' => UsdAmount::format($lineCost), 'route' => $option['route']];
            }
        }

        return null;
    }

    /**
     * Whether the plan buys the line, and if not, why.
     *
     * @param array<string,mixed> $line The answer's line.
     * @param list<array<string,mixed>> $carriers Its carriers.
     * @param array<string,string>|null $chosen The distributor the plan buys it from, or null.
     *
     * @return string PLANNED, NO_CARRIER, NOT_CARRIED or UNKNOWN_PRODUCT.
     */
    private static function status(array $line, array $carriers, ?array $chosen): string {

        if (($line['status'] ?? '') === self::UNKNOWN_PRODUCT) {
            return self::UNKNOWN_PRODUCT;
        }

        if ($carriers === []) {
            return self::NOT_CARRIED;
        }

        return $chosen === null ? self::NO_CARRIER : self::PLANNED;
    }
}
