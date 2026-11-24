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
 * The last 5 fatal errors raised in the plugin's own files, scrubbed, and those of the last day.
 */
final class FatalWatch {

    /** `{entries: list<{at, file, line, message, count}>, fatals: HourlyTally}`. Not autoloaded. */
    public const OPTION = 'fflmonkey_feed_recent_fatals';

    /** The most entries kept. */
    public const CAP = 5;

    /** The error types that end a request. */
    private const FATAL_TYPES = [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR, E_RECOVERABLE_ERROR];

    /**
     * The plugin's directory, with a trailing slash.
     *
     * @var string
     */
    private static $pluginDirectory = '';

    /**
     * Whether this request's fatal error is kept already.
     *
     * @var bool
     */
    private static $hasRecorded = false;

    /**
     * Watches WordPress's fatal error handler, and the end of the request for when that handler does not run.
     *
     * @param string $pluginDirectory The plugin's directory.
     *
     * @return void
     */
    public static function register(string $pluginDirectory): void {

        self::$pluginDirectory = $pluginDirectory;

        add_filter('wp_php_error_message', [self::class, 'onErrorMessage'], 10, 2);
        register_shutdown_function([self::class, 'onShutdown']);
    }

    /**
     * Keeps the error WordPress's handler is about to show, and leaves its message as it is.
     *
     * @param mixed $message The message WordPress shows.
     * @param mixed $error The error, as `error_get_last()` gives it.
     *
     * @return mixed The message, unchanged.
     */
    public static function onErrorMessage($message, $error) {

        self::record($error);

        return $message;
    }

    /**
     * Keeps the request's last error at its end, unless WordPress's handler had it kept.
     *
     * @return void
     */
    public static function onShutdown(): void {

        if (!self::$hasRecorded) {
            self::record(error_get_last());
        }
    }

    /**
     * Whether an error ends the request and was raised in a file inside the plugin's directory. Pure.
     *
     * @param mixed $error The error, as `error_get_last()` gives it.
     * @param string $pluginDirectory The plugin's directory.
     *
     * @return bool True for a fatal error in one of the plugin's files.
     */
    public static function isOurs($error, string $pluginDirectory): bool {

        if (!is_array($error) || !isset($error['type'], $error['file']) || !in_array($error['type'], self::FATAL_TYPES, true)) {
            return false;
        }

        $directory = rtrim(str_replace('\\', '/', $pluginDirectory), '/') . '/';

        return strlen($directory) > 1 && strpos(str_replace('\\', '/', (string) $error['file']), $directory) === 0;
    }

    /**
     * The entry kept for an error: its file inside the plugin, its line, and its message before the stack trace, scrubbed. Pure.
     *
     * @param array<string,mixed> $error The error.
     * @param string $pluginDirectory The plugin's directory.
     * @param LineScrubber $scrubber The scrubber.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array{at:string,file:string,line:int,message:string,count:int} The entry.
     */
    public static function entry(array $error, string $pluginDirectory, LineScrubber $scrubber, int $now): array {

        $directory = rtrim(str_replace('\\', '/', $pluginDirectory), '/') . '/';
        $file      = substr(str_replace('\\', '/', (string) $error['file']), strlen($directory));
        $message   = (string) ($error['message'] ?? '');
        $trace     = strpos($message, 'Stack trace:');

        return [
            'at'      => gmdate('Y-m-d\TH:i:s\Z', $now),
            'file'    => $scrubber->scrub($file),
            'line'    => (int) ($error['line'] ?? 0),
            'message' => $scrubber->scrub($trace === false ? $message : substr($message, 0, $trace)),
            'count'   => 1,
        ];
    }

    /**
     * The entries kept, oldest first.
     *
     * @return list<array<string,mixed>> The entries.
     */
    public static function entries(): array {

        return self::stored()['entries'];
    }

    /**
     * How many fatal errors the plugin's files raised in the last 24 hours.
     *
     * @param int $now The time, as a Unix timestamp.
     *
     * @return int The count.
     */
    public static function fatalsInLastDay(int $now): int {

        return HourlyTally::total(self::stored()['fatals'], $now);
    }

    /**
     * Keeps an error of the plugin's. Never throws: it runs while a request dies.
     *
     * @param mixed $error The error, as `error_get_last()` gives it.
     *
     * @return void
     */
    private static function record($error): void {

        if (self::$hasRecorded || !self::isOurs($error, self::$pluginDirectory) || !function_exists('update_option')) {
            return;
        }

        self::$hasRecorded = true;

        try {
            $now               = time();
            $stored            = self::stored();
            $stored['entries'] = RecentProblems::ring($stored['entries'], self::entry($error, self::$pluginDirectory, LocalScrubber::make(), $now), self::CAP);
            $stored['fatals']  = HourlyTally::add($stored['fatals'], $now);

            update_option(self::OPTION, $stored, false);
        } catch (Throwable $exception) {
            return;
        }
    }

    /**
     * The option as stored, every part in its shape.
     *
     * @return array{entries:list<array<string,mixed>>,fatals:array<int|string,mixed>} The entries and the tally.
     */
    private static function stored(): array {

        $stored = get_option(self::OPTION, []);
        $stored = is_array($stored) ? $stored : [];

        return [
            'entries' => isset($stored['entries']) && is_array($stored['entries']) ? array_values(array_filter($stored['entries'], 'is_array')) : [],
            'fatals'  => isset($stored['fatals']) && is_array($stored['fatals']) ? $stored['fatals'] : [],
        ];
    }
}
