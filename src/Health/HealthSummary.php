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
 * The health summary the hourly check-in carries: a few counts and the last loopback, at most 1 KB. Pure.
 */
final class HealthSummary {

    public const SCHEMA = 1;

    /** The most bytes the summary takes as JSON. */
    public const MAX_BYTES = 1024;

    /**
     * The summary, every field in its type: counts never below 0, the status a valid HTTP status or null, the time ISO 8601 or null.
     *
     * @param array<string,mixed> $facts `queue_pending`, `queue_oldest_overdue_s`, `queue_failed_24h`, `errors_24h`,
     *                                   `fatals_24h`, `wp_cron_disabled`, `loopback_cron_status` and `checked_at`.
     *
     * @return array{schema:int,queue_pending:int,queue_oldest_overdue_s:int,queue_failed_24h:int,errors_24h:int,fatals_24h:int,wp_cron_disabled:bool,loopback_cron_status:int|null,checked_at:string|null} The summary.
     */
    public static function of(array $facts): array {

        $status = $facts['loopback_cron_status'] ?? null;

        return [
            'schema'                 => self::SCHEMA,
            'queue_pending'          => self::count($facts['queue_pending'] ?? 0),
            'queue_oldest_overdue_s' => self::count($facts['queue_oldest_overdue_s'] ?? 0),
            'queue_failed_24h'       => self::count($facts['queue_failed_24h'] ?? 0),
            'errors_24h'             => self::count($facts['errors_24h'] ?? 0),
            'fatals_24h'             => self::count($facts['fatals_24h'] ?? 0),
            'wp_cron_disabled'       => ($facts['wp_cron_disabled'] ?? false) === true,
            'loopback_cron_status'   => is_int($status) && $status >= 100 && $status <= 599 ? $status : null,
            'checked_at'             => ReportLimits::time($facts['checked_at'] ?? null),
        ];
    }

    /**
     * A count, never below 0 and never past what JSON carries exactly.
     *
     * @param mixed $value The value.
     *
     * @return int The count.
     */
    private static function count($value): int {

        return is_numeric($value) ? (int) min(max(0, (int) $value), 2147483647) : 0;
    }
}
