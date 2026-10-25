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

namespace Fflmonkey\Feed\Sync;

/**
 * Whether WP-Cron and Action Scheduler are running the plugin's work, judged by the oldest job that is overdue and seen twice.
 */
final class SchedulerHealth {

    /**
     * Report it now.
     *
     * @readonly
     *
     * @var bool
     */
    public $stuck;

    /**
     * Seconds past due; 0 when nothing is overdue.
     *
     * @readonly
     *
     * @var int
     */
    public $overdueFor;

    /**
     * What to remember for the next request; null to forget.
     *
     * @var array{id: string, seen_at: int}|null
     *
     * @readonly
     */
    public $sighting;

    /** How late a job must be before it counts as missed; the same numbers core's Site Health uses. */
    public const MISSED_AFTER                 = 5 * 60;
    public const MISSED_AFTER_WITHOUT_WP_CRON = 60 * 60;

    /** How long the same missed job must stay missed before it is reported. */
    public const CONFIRM_AFTER = 15 * 60;

    /**
     * @param bool $stuck Whether to report it now.
     * @param int $overdueFor Seconds past due.
     * @param array{id:string, seen_at:int}|null $sighting What to remember, or null.
     */
    private function __construct(bool $stuck, int $overdueFor, ?array $sighting) {

        $this->stuck      = $stuck;
        $this->overdueFor = $overdueFor;
        $this->sighting   = $sighting;
    }

    /**
     * The hourly heartbeat, WP-Cron's one job for this plugin; with WP-Cron disabled, an hour late is reported at first sight.
     *
     * @param int $now The current Unix time.
     * @param int|null $dueAt `wp_next_scheduled()`, null when it is not scheduled.
     * @param bool $wpCronDisabled Whether the site sets `DISABLE_WP_CRON`.
     * @param array{id:string, seen_at:int}|null $sighting What the previous request remembered, or null.
     *
     * @return self The verdict.
     */
    public static function heartbeat(int $now, ?int $dueAt, bool $wpCronDisabled, ?array $sighting): self {

        if ($dueAt === null || $now - $dueAt <= self::MISSED_AFTER) {
            return new self(false, 0, null);
        }

        $health = self::sighted((string) $dueAt, $now, $now - $dueAt, $sighting);

        if ($wpCronDisabled && $health->overdueFor > self::MISSED_AFTER_WITHOUT_WP_CRON) {
            return new self(true, $health->overdueFor, $health->sighting);
        }

        return $health;
    }

    /**
     * The oldest action in our queue that was due more than MISSED_AFTER ago; a backlog being worked moves it along.
     *
     * @param int $now The current Unix time.
     * @param int|null $actionId The oldest overdue action's id, null when there is none.
     * @param int|null $dueAt When that action was due, null when there is none.
     * @param array{id:string, seen_at:int}|null $sighting What the previous request remembered, or null.
     *
     * @return self The verdict.
     */
    public static function queue(int $now, ?int $actionId, ?int $dueAt, ?array $sighting): self {

        if ($actionId === null || $dueAt === null) {
            return new self(false, 0, null);
        }

        return self::sighted((string) $actionId, $now, max(0, $now - $dueAt), $sighting);
    }

    /**
     * An overdue job: remembered at first sight, reported once the same one is still overdue CONFIRM_AFTER later.
     *
     * @param string $jobId What identifies the job, changing when it runs.
     * @param int $now The current Unix time.
     * @param int $overdueFor Seconds past due.
     * @param array{id:string, seen_at:int}|null $sighting What the previous request remembered, or null.
     *
     * @return self The verdict.
     */
    private static function sighted(string $jobId, int $now, int $overdueFor, ?array $sighting): self {

        if ($sighting === null || $sighting['id'] !== $jobId) {
            return new self(false, $overdueFor, ['id' => $jobId, 'seen_at' => $now]);
        }

        return new self($now - $sighting['seen_at'] >= self::CONFIRM_AFTER, $overdueFor, $sighting);
    }
}
