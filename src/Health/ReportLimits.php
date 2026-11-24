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

use Fflmonkey\Feed\Support\ErrorReference;

/**
 * The report's lists and words held to their limits, every message scrubbed again as it is sent. Pure.
 */
final class ReportLimits {

    /** The most entries each list keeps, newest kept. */
    public const RECENT_CAP = RecentProblems::CAP;
    public const FATALS_CAP = FatalWatch::CAP;
    public const FAILED_CAP = QueueFacts::FAILED_CAP;

    /** The levels a recent problem may have. */
    private const LEVELS = ['warning', 'error'];

    /**
     * The report with its lists cut to their caps and every entry rebuilt from its own fields, scrubbed.
     *
     * @param array<string,mixed> $report The report as gathered.
     * @param LineScrubber $scrubber Scrubs each message again.
     *
     * @return array<string,mixed> The report.
     */
    public static function apply(array $report, LineScrubber $scrubber): array {

        $report['log']['recent'] = self::each($report['log']['recent'] ?? [], self::RECENT_CAP, static function (array $entry) use ($scrubber): array {

            return self::recent($entry, $scrubber);
        });
        $report['log']['fatals'] = self::each($report['log']['fatals'] ?? [], self::FATALS_CAP, static function (array $entry) use ($scrubber): array {

            return self::fatal($entry, $scrubber);
        });
        $report['queue']['failed'] = self::each($report['queue']['failed'] ?? [], self::FAILED_CAP, static function (array $entry) use ($scrubber): array {

            return self::failure($entry, $scrubber);
        });

        foreach (['loopback_cron', 'loopback_rest'] as $loopback) {
            if (isset($report['scheduler'][$loopback]['error']) && is_string($report['scheduler'][$loopback]['error'])) {
                $report['scheduler'][$loopback]['error'] = $scrubber->scrub($report['scheduler'][$loopback]['error']);
            }
        }

        return $report;
    }

    /**
     * A time as the report writes it, or null when the value is not one. Pure.
     *
     * @param mixed $value The value.
     *
     * @return string|null The time, `YYYY-MM-DDTHH:MM:SSZ`.
     */
    public static function time($value): ?string {

        return is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/', $value) === 1 ? $value : null;
    }

    /**
     * The newest entries of a list, each rebuilt.
     *
     * @param mixed $entries The list.
     * @param int $cap The most entries kept.
     * @param callable $rebuild Rebuilds one entry.
     *
     * @return list<array<string,mixed>> The entries, oldest first.
     */
    private static function each($entries, int $cap, callable $rebuild): array {

        if (!is_array($entries)) {
            return [];
        }

        $kept = array_slice(array_values(array_filter($entries, 'is_array')), -$cap);

        return array_values(array_map($rebuild, $kept));
    }

    /**
     * One recent problem.
     *
     * @param array<string,mixed> $entry The entry as kept.
     * @param LineScrubber $scrubber Scrubs the message.
     *
     * @return array{at:string|null,level:string,reference:string,message:string,count:int} The entry.
     */
    private static function recent(array $entry, LineScrubber $scrubber): array {

        $level = $entry['level'] ?? '';

        return [
            'at'        => self::time($entry['at'] ?? null),
            'level'     => in_array($level, self::LEVELS, true) ? $level : 'error',
            'reference' => ErrorReference::parse(is_string($entry['reference'] ?? null) ? $entry['reference'] : ''),
            'message'   => $scrubber->scrub(self::text($entry['message'] ?? '')),
            'count'     => self::positive($entry['count'] ?? 1),
        ];
    }

    /**
     * One fatal error.
     *
     * @param array<string,mixed> $entry The entry as kept.
     * @param LineScrubber $scrubber Scrubs the file and the message.
     *
     * @return array{at:string|null,file:string,line:int,message:string,count:int} The entry.
     */
    private static function fatal(array $entry, LineScrubber $scrubber): array {

        return [
            'at'      => self::time($entry['at'] ?? null),
            'file'    => $scrubber->scrub(self::text($entry['file'] ?? '')),
            'line'    => max(0, is_numeric($entry['line'] ?? null) ? (int) $entry['line'] : 0),
            'message' => $scrubber->scrub(self::text($entry['message'] ?? '')),
            'count'   => self::positive($entry['count'] ?? 1),
        ];
    }

    /**
     * One failed action.
     *
     * @param array<string,mixed> $entry The entry as read.
     * @param LineScrubber $scrubber Scrubs the message.
     *
     * @return array{hook:string,failed_at:string|null,message:string} The entry.
     */
    private static function failure(array $entry, LineScrubber $scrubber): array {

        return [
            'hook'      => QueueFacts::listedHook(self::text($entry['hook'] ?? '')),
            'failed_at' => self::time($entry['failed_at'] ?? null),
            'message'   => $scrubber->scrub(self::text($entry['message'] ?? '')),
        ];
    }

    /**
     * A value as text.
     *
     * @param mixed $value The value.
     *
     * @return string The value, or '' when it is not a scalar.
     */
    private static function text($value): string {

        return is_scalar($value) ? (string) $value : '';
    }

    /**
     * A count, at least 1.
     *
     * @param mixed $value The value.
     *
     * @return int The count.
     */
    private static function positive($value): int {

        return max(1, is_numeric($value) ? (int) $value : 1);
    }
}
