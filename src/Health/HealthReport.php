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

use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Http\HealthController;
use Fflmonkey\Feed\Sync\Heartbeat\Heartbeat;

use const Fflmonkey\Feed\VERSION;

/**
 * The website health report: the scheduler, the queue, the log and the setup, gathered, scrubbed and held to 16 KB.
 */
final class HealthReport {

    public const SCHEMA  = 1;
    public const PRODUCT = 'data_feed';

    /** The most bytes the report takes as JSON. */
    public const MAX_BYTES = 16384;

    /** The lists entries are dropped from, oldest first, to fit. */
    private const LISTS = [['log', 'recent'], ['queue', 'failed'], ['log', 'fatals']];

    /**
     * Gathers the report, with both loopbacks, and records the check for the hourly check-in.
     *
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array<string,mixed> The report.
     */
    public function build(int $now): array {

        $scrubber = LocalScrubber::make();
        $loopback = Loopback::check(HealthController::NAMESPACE, $scrubber);

        LastCheck::record($now, $loopback['cron']['status']);

        $report = [
            'schema'         => self::SCHEMA,
            'product'        => self::PRODUCT,
            'plugin_version' => SetupFacts::value(VERSION),
            'generated_at'   => gmdate('Y-m-d\TH:i:s\Z', $now),
            'scheduler'      => SchedulerFacts::read($now, Heartbeat::HOOK, $loopback),
            'queue'          => QueueFacts::read($now, Queue::GROUP, $scrubber),
            'log'            => [
                'errors_24h' => RecentProblems::errorsInLastDay($now),
                'recent'     => RecentProblems::entries(),
                'fatals'     => FatalWatch::entries(),
            ],
            'setup' => SetupFacts::read(),
        ];

        return self::fitted(ReportLimits::apply($report, $scrubber));
    }

    /**
     * The report within a size: the oldest entry of the longest list dropped until its JSON fits. Pure.
     *
     * @param array<string,mixed> $report The report.
     * @param int $maxBytes The most bytes its JSON may take.
     *
     * @return array<string,mixed> The report.
     */
    public static function fitted(array $report, int $maxBytes = self::MAX_BYTES): array {

        while (self::size($report) > $maxBytes) {
            $list = self::longestList($report);

            if ($list === null) {
                return $report;
            }

            array_shift($report[$list[0]][$list[1]]);
        }

        return $report;
    }

    /**
     * The bytes the report takes as JSON, escaped as WordPress's REST server sends it.
     *
     * @param array<string,mixed> $report The report.
     *
     * @return int The bytes, or the most there are when it cannot be encoded.
     */
    private static function size(array $report): int {

        $json = json_encode($report);

        return is_string($json) ? strlen($json) : PHP_INT_MAX;
    }

    /**
     * The list holding the most entries, the first of the lists on a tie.
     *
     * @param array<string,mixed> $report The report.
     *
     * @return array{0:string,1:string}|null The list's path, or null when every list is empty.
     */
    private static function longestList(array $report): ?array {

        $longest = null;
        $most    = 0;

        foreach (self::LISTS as $list) {
            $count = isset($report[$list[0]][$list[1]]) && is_array($report[$list[0]][$list[1]]) ? count($report[$list[0]][$list[1]]) : 0;

            if ($count > $most) {
                $longest = $list;
                $most    = $count;
            }
        }

        return $longest;
    }
}
