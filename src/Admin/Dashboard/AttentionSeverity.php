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

namespace Fflmonkey\Feed\Admin\Dashboard;

/**
 * Splits the attention list into the problems to fix and the information that needs no fixing.
 */
final class AttentionSeverity {

    /** The severity of an item that only informs. */
    public const INFORMATION = 'info';

    /**
     * The items the owner has to fix.
     *
     * @param list<array<string, mixed>> $items The attention list.
     *
     * @return list<array<string, mixed>> The items that are not information, in order.
     */
    public static function problems(array $items): array {

        return array_values(array_filter($items, static function ($item): bool {

            return !self::isInformation($item);
        }));
    }

    /**
     * The items that only inform.
     *
     * @param list<array<string, mixed>> $items The attention list.
     *
     * @return list<array<string, mixed>> The information items, in order.
     */
    public static function information(array $items): array {

        return array_values(array_filter($items, static function ($item): bool {

            return self::isInformation($item);
        }));
    }

    /**
     * Whether an item only informs.
     *
     * @param mixed $item One item of the list.
     *
     * @return bool
     */
    private static function isInformation($item): bool {

        return is_array($item) && ($item['severity'] ?? null) === self::INFORMATION;
    }
}
