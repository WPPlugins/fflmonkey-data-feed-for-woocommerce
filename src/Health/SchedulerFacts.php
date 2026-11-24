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
 * How WP-Cron stands on this website: its switches, the plugin's check-in, the last run, overdue events counted, and the loopbacks.
 */
final class SchedulerFacts {

    /** Seconds past due before a WP-Cron event counts as overdue; core's Site Health uses the same. */
    public const OVERDUE_AFTER = 300;

    /**
     * The facts.
     *
     * @param int $now The time, as a Unix timestamp.
     * @param string $heartbeatHook The plugin's hourly WP-Cron hook.
     * @param array{cron:array<string,mixed>,rest:array<string,mixed>} $loopback The loopbacks just made.
     *
     * @return array<string,mixed> The `scheduler` part of the report.
     */
    public static function read(int $now, string $heartbeatHook, array $loopback): array {

        $marks   = SchedulerMarks::read();
        $dueAt   = wp_next_scheduled($heartbeatHook);
        $overdue = self::overdue(function_exists('wp_get_ready_cron_jobs') ? wp_get_ready_cron_jobs() : [], $now);

        return [
            'wp_cron_disabled'      => self::isWpCronDisabled(),
            'alternate_wp_cron'     => defined('ALTERNATE_WP_CRON') && ALTERNATE_WP_CRON,
            'heartbeat_due_at'      => is_int($dueAt) ? self::time($dueAt) : null,
            'wp_cron_seen_at'       => $marks['wp_cron_seen_at'] > 0 ? self::time($marks['wp_cron_seen_at']) : null,
            'cron_overdue_events'   => $overdue['count'],
            'cron_oldest_overdue_s' => $overdue['oldest_s'],
            'loopback_cron'         => $loopback['cron'],
            'loopback_rest'         => $loopback['rest'],
        ];
    }

    /**
     * Whether `DISABLE_WP_CRON` is set.
     *
     * @return bool True when page views do not run WP-Cron.
     */
    public static function isWpCronDisabled(): bool {

        return defined('DISABLE_WP_CRON') && DISABLE_WP_CRON;
    }

    /**
     * How many WP-Cron events of any hook are more than 5 minutes past due, and how late the oldest is. Counts only. Pure.
     *
     * @param array<int|string,mixed> $cron WP-Cron's events by time, then hook, then key.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array{count:int,oldest_s:int} The count, and the oldest's seconds past due, 0 when none.
     */
    public static function overdue(array $cron, int $now): array {

        $count  = 0;
        $oldest = 0;

        foreach ($cron as $timestamp => $hooks) {
            if (!is_numeric($timestamp) || !is_array($hooks) || $now - (int) $timestamp <= self::OVERDUE_AFTER) {
                continue;
            }

            foreach ($hooks as $events) {
                $count += is_array($events) ? count($events) : 0;
            }

            $oldest = max($oldest, $now - (int) $timestamp);
        }

        return ['count' => $count, 'oldest_s' => $oldest];
    }

    /**
     * A time as the report writes it.
     *
     * @param int $timestamp A Unix timestamp.
     *
     * @return string The UTC time, ISO 8601.
     */
    private static function time(int $timestamp): string {

        return gmdate('Y-m-d\TH:i:s\Z', $timestamp);
    }
}
