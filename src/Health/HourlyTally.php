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

namespace Fflmonkey\Feed\Health;

/**
 * A count per hour over the last 24 hours, keyed by the hour's number since the epoch. Pure.
 */
final class HourlyTally {

    /** The hours a tally keeps. */
    public const HOURS = 24;

    /**
     * The tally with one more at the given time, and the hours older than a day dropped.
     *
     * @param array<int|string,mixed> $hours The tally as stored.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array<int,int> The tally.
     */
    public static function add(array $hours, int $now): array {

        $hour         = intdiv($now, 3600);
        $hours        = self::recent($hours, $now);
        $hours[$hour] = ($hours[$hour] ?? 0) + 1;

        return $hours;
    }

    /**
     * How many the tally holds for the last 24 hours.
     *
     * @param array<int|string,mixed> $hours The tally as stored.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return int The count.
     */
    public static function total(array $hours, int $now): int {

        return (int) array_sum(self::recent($hours, $now));
    }

    /**
     * The hours of the last day, each a positive count.
     *
     * @param array<int|string,mixed> $hours The tally as stored.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array<int,int> The hours kept.
     */
    private static function recent(array $hours, int $now): array {

        $oldest = intdiv($now, 3600) - self::HOURS + 1;
        $kept   = [];

        foreach ($hours as $hour => $count) {
            if (is_numeric($hour) && (int) $hour >= $oldest && is_int($count) && $count > 0) {
                $kept[(int) $hour] = $count;
            }
        }

        return $kept;
    }
}
