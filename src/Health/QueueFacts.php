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

use DateTime;
use Throwable;
use DateTimeZone;
use ActionScheduler;

/**
 * How the plugin's Action Scheduler group stands: what waits, how late, the last run, and what failed in the last day.
 */
final class QueueFacts {

    /** The most failed actions listed. */
    public const FAILED_CAP = 10;

    /** The longest hook name kept. */
    public const HOOK_LENGTH = 64;

    /** What a hook outside the plugin's prefix is listed as. */
    public const OTHER_HOOK = '[other]';

    /** The prefix of the plugin's hooks. */
    private const HOOK_PREFIX = 'fflmonkey_';

    /**
     * The `queue` part of the report.
     *
     * @param int $now The time, as a Unix timestamp.
     * @param string $group The plugin's Action Scheduler group.
     * @param LineScrubber $scrubber Scrubs each failure's message.
     *
     * @return array<string,mixed> The facts.
     */
    public static function read(int $now, string $group, LineScrubber $scrubber): array {

        $counts = self::counts($now, $group);
        $marks  = SchedulerMarks::read();

        return [
            'group'            => $group,
            'pending'          => $counts['pending'],
            'past_due'         => $counts['past_due'],
            'oldest_overdue_s' => $counts['oldest_overdue_s'],
            'run_at'           => $marks['queue_run_at'] > 0 ? gmdate('Y-m-d\TH:i:s\Z', $marks['queue_run_at']) : null,
            'runner'           => $marks['queue_runner'] !== '' ? $marks['queue_runner'] : null,
            'failed_24h'       => $counts['failed_24h'],
            'failed'           => self::failed($now, $group, $scrubber),
        ];
    }

    /**
     * The counts: pending, pending and due, how late the oldest due is, and failed in the last 24 hours.
     *
     * @param int $now The time, as a Unix timestamp.
     * @param string $group The plugin's Action Scheduler group.
     *
     * @return array{pending:int,past_due:int,oldest_overdue_s:int,failed_24h:int} The counts, zeros without Action Scheduler.
     */
    public static function counts(int $now, string $group): array {

        $none = ['pending' => 0, 'past_due' => 0, 'oldest_overdue_s' => 0, 'failed_24h' => 0];

        if (!class_exists(ActionScheduler::class)) {
            return $none;
        }

        try {
            $pending = ['group' => $group, 'status' => 'pending'];
            $due     = $pending + ['date' => self::at($now), 'date_compare' => '<='];

            return [
                'pending'          => self::count($pending),
                'past_due'         => self::count($due),
                'oldest_overdue_s' => self::oldestDueSeconds($due, $now),
                'failed_24h'       => self::count(['group' => $group, 'status' => 'failed', 'modified' => self::at($now - 86400), 'modified_compare' => '>=']),
            ];
        } catch (Throwable $exception) {
            return $none;
        }
    }

    /**
     * The hook a failure is listed under: the plugin's own, cut to 64 characters, or `[other]`. Pure.
     *
     * @param string $hook The action's hook.
     *
     * @return string The hook as listed.
     */
    public static function listedHook(string $hook): string {

        if (strpos($hook, self::HOOK_PREFIX) !== 0 || preg_match('/^[a-z0-9_\-]+$/', $hook) !== 1) {
            return self::OTHER_HOOK;
        }

        return substr($hook, 0, self::HOOK_LENGTH);
    }

    /**
     * The last actions that failed in the last 24 hours, oldest first, with the last line of each one's log. Never their arguments.
     *
     * @param int $now The time, as a Unix timestamp.
     * @param string $group The plugin's Action Scheduler group.
     * @param LineScrubber $scrubber Scrubs each message.
     *
     * @return list<array{hook:string,failed_at:string|null,message:string}> The failures.
     */
    private static function failed(int $now, string $group, LineScrubber $scrubber): array {

        if (!class_exists(ActionScheduler::class)) {
            return [];
        }

        try {
            $ids = ActionScheduler::store()->query_actions([
                'group'            => $group,
                'status'           => 'failed',
                'modified'         => self::at($now - 86400),
                'modified_compare' => '>=',
                'orderby'          => 'modified',
                'order'            => 'DESC',
                'per_page'         => self::FAILED_CAP,
            ]);
        } catch (Throwable $exception) {
            return [];
        }

        $failed = [];

        foreach (is_array($ids) ? array_reverse($ids) : [] as $actionId) {
            $failed[] = self::failure((int) $actionId, $scrubber);
        }

        return $failed;
    }

    /**
     * One failure: its hook, when its last log line was written, and that line, scrubbed.
     *
     * @param int $actionId The action's id.
     * @param LineScrubber $scrubber Scrubs the message.
     *
     * @return array{hook:string,failed_at:string|null,message:string} The failure.
     */
    private static function failure(int $actionId, LineScrubber $scrubber): array {

        try {
            $hook = (string) ActionScheduler::store()->fetch_action((string) $actionId)->get_hook();
            $logs = ActionScheduler::logger()->get_logs((string) $actionId);
            $last = is_array($logs) && $logs !== [] ? end($logs) : null;
        } catch (Throwable $exception) {
            return ['hook' => self::OTHER_HOOK, 'failed_at' => null, 'message' => ''];
        }

        return [
            'hook'      => self::listedHook($hook),
            'failed_at' => $last !== null ? $last->get_date()->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d\TH:i:s\Z') : null,
            'message'   => $last !== null ? $scrubber->scrub((string) $last->get_message()) : '',
        ];
    }

    /**
     * How many actions a query finds.
     *
     * @param array<string,mixed> $query The query.
     *
     * @return int The count.
     */
    private static function count(array $query): int {

        return (int) ActionScheduler::store()->query_actions($query, 'count');
    }

    /**
     * Seconds past due of the oldest action a query of due actions finds.
     *
     * @param array<string,mixed> $due The query of due actions.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return int The seconds, 0 when none is due.
     */
    private static function oldestDueSeconds(array $due, int $now): int {

        $ids = ActionScheduler::store()->query_actions($due + ['orderby' => 'date', 'order' => 'ASC', 'per_page' => 1]);

        if (!is_array($ids) || $ids === []) {
            return 0;
        }

        return max(0, $now - ActionScheduler::store()->get_date((string) reset($ids))->getTimestamp());
    }

    /**
     * A time as Action Scheduler's queries take it.
     *
     * @param int $timestamp A Unix timestamp.
     *
     * @return DateTime The time, in UTC.
     */
    private static function at(int $timestamp): DateTime {

        return new DateTime('@' . $timestamp);
    }
}
