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

/**
 * When WP-Cron last ran on this website, and when Action Scheduler last ran its queue and from what.
 */
final class SchedulerMarks {

    /** `{wp_cron_seen_at, queue_run_at, queue_runner}`, Unix times. Not autoloaded. */
    public const OPTION = 'fflmonkey_feed_scheduler_marks';

    public const RUNNER_WP_CRON       = 'wp_cron';
    public const RUNNER_WP_CLI        = 'wp_cli';
    public const RUNNER_ASYNC_REQUEST = 'async_request';
    public const RUNNER_REQUEST       = 'request';

    /** Seconds between two marks of a WP-Cron run. */
    private const WP_CRON_EVERY = 300;

    /** Seconds between two marks of a queue run by the same runner. */
    private const QUEUE_EVERY = 60;

    /**
     * Marks this request when WP-Cron runs it, and every queue run Action Scheduler finishes.
     *
     * @return void
     */
    public static function register(): void {

        if (wp_doing_cron()) {
            self::markWpCron(time());
        }

        add_action('action_scheduler_after_process_queue', static function (): void {

            self::markQueueRun(time());
        });
    }

    /**
     * The marks as stored, 0 and '' for none.
     *
     * @return array{wp_cron_seen_at:int,queue_run_at:int,queue_runner:string} The marks.
     */
    public static function read(): array {

        $stored = get_option(self::OPTION, []);
        $stored = is_array($stored) ? $stored : [];

        return [
            'wp_cron_seen_at' => (int) ($stored['wp_cron_seen_at'] ?? 0),
            'queue_run_at'    => (int) ($stored['queue_run_at'] ?? 0),
            'queue_runner'    => (string) ($stored['queue_runner'] ?? ''),
        ];
    }

    /**
     * What ran a queue: WP-Cron, WP-CLI, Action Scheduler's own request to admin-ajax, or a page request. Pure.
     *
     * @param bool $isWpCron Whether WP-Cron runs the request.
     * @param bool $isWpCli Whether WP-CLI runs it.
     * @param bool $isAjax Whether it is an admin-ajax request.
     *
     * @return string One of the RUNNER_ constants.
     */
    public static function runnerFor(bool $isWpCron, bool $isWpCli, bool $isAjax): string {

        if ($isWpCron) {
            return self::RUNNER_WP_CRON;
        }

        if ($isWpCli) {
            return self::RUNNER_WP_CLI;
        }

        return $isAjax ? self::RUNNER_ASYNC_REQUEST : self::RUNNER_REQUEST;
    }

    /**
     * Marks a WP-Cron run, at most once every 5 minutes.
     *
     * @param int $now The time, as a Unix timestamp.
     *
     * @return void
     */
    private static function markWpCron(int $now): void {

        $marks = self::read();

        if ($now - $marks['wp_cron_seen_at'] < self::WP_CRON_EVERY) {
            return;
        }

        $marks['wp_cron_seen_at'] = $now;

        self::write($marks);
    }

    /**
     * Marks a queue run and its runner, at most once a minute for the same runner.
     *
     * @param int $now The time, as a Unix timestamp.
     *
     * @return void
     */
    private static function markQueueRun(int $now): void {

        $marks  = self::read();
        $runner = self::runnerFor(wp_doing_cron(), defined('WP_CLI') && WP_CLI, wp_doing_ajax());

        if ($runner === $marks['queue_runner'] && $now - $marks['queue_run_at'] < self::QUEUE_EVERY) {
            return;
        }

        $marks['queue_run_at'] = $now;
        $marks['queue_runner'] = $runner;

        self::write($marks);
    }

    /**
     * Stores the marks. Never throws: it runs inside WP-Cron and Action Scheduler.
     *
     * @param array{wp_cron_seen_at:int,queue_run_at:int,queue_runner:string} $marks The marks.
     *
     * @return void
     */
    private static function write(array $marks): void {

        try {
            update_option(self::OPTION, $marks, false);
        } catch (Throwable $exception) {
            return;
        }
    }
}
