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

use Throwable;
use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Support\Settings;

/**
 * The health summary for the hourly check-in, from counts and the last full check; it never makes a loopback itself.
 */
final class HeartbeatHealth {

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Reads the switch from the settings.
     *
     * @param Settings $settings The plugin's settings.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * The summary, or none while sharing the website's health is switched off.
     *
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array<string,mixed>|null The summary, or null when switched off or unreadable.
     */
    public function summary(int $now): ?array {

        if (!$this->settings->sharesHealth()) {
            return null;
        }

        try {
            $queue = QueueFacts::counts($now, Queue::GROUP);
            $last  = LastCheck::read();

            return HealthSummary::of([
                'queue_pending'          => $queue['pending'],
                'queue_oldest_overdue_s' => $queue['oldest_overdue_s'],
                'queue_failed_24h'       => $queue['failed_24h'],
                'errors_24h'             => RecentProblems::errorsInLastDay($now),
                'fatals_24h'             => FatalWatch::fatalsInLastDay($now),
                'wp_cron_disabled'       => SchedulerFacts::isWpCronDisabled(),
                'loopback_cron_status'   => $last !== null ? $last['loopback_cron_status'] : null,
                'checked_at'             => $last !== null ? gmdate('Y-m-d\TH:i:s\Z', $last['at']) : null,
            ]);
        } catch (Throwable $exception) {
            return null;
        }
    }
}
