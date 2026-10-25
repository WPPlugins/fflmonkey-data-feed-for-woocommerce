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

use DateTimeZone;
use DateTimeImmutable;
use Fflmonkey\Feed\Install\Schema;

/**
 * Events applied per day over the last days, from the processed-events ledger, on the site's day boundaries.
 */
final class DailyActivity {

    /**
     * Counts applied events per day, oldest day first.
     *
     * @param int $days How many days, today included.
     *
     * @return array{today: int, daily: list<int>} Today's count, and one count per day.
     */
    public static function lastDays(int $days): array {

        global $wpdb;

        $daily = array_fill(0, $days, 0);
        $table = Schema::processedEventsTable();

        // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- reads our own ledger table.
        if ((string) $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $table)) !== $table) {
            return ['today' => 0, 'daily' => $daily];
        }

        $timezone = wp_timezone();
        $start    = current_datetime()->setTime(0, 0)->modify('-' . ($days - 1) . ' days');
        $from     = $start->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');

        // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- reads our own ledger table.
        $rows = $wpdb->get_col($wpdb->prepare(
            "SELECT processed_at FROM %i WHERE status = 'applied' AND processed_at >= %s",
            $table,
            $from
        ));

        foreach ((array) $rows as $processedAt) {
            $dayIndex = self::dayIndexOf((string) $processedAt, $start, $timezone);

            if ($dayIndex >= 0 && $dayIndex < $days) {
                $daily[$dayIndex]++;
            }
        }

        return ['today' => $daily[$days - 1], 'daily' => $daily];
    }

    /**
     * Which day of the span a UTC timestamp falls on, in the site's time zone.
     *
     * @param string $processedAt The ledger's timestamp, UTC.
     * @param DateTimeImmutable $start Midnight on the span's first day.
     * @param DateTimeZone $timezone The site's time zone.
     *
     * @return int Days after the start; negative before it.
     */
    private static function dayIndexOf(string $processedAt, DateTimeImmutable $start, DateTimeZone $timezone): int {

        $local = (new DateTimeImmutable($processedAt, new DateTimeZone('UTC')))->setTimezone($timezone);

        return (int) $start->diff(new DateTimeImmutable($local->format('Y-m-d'), $timezone))->format('%r%a');
    }
}
