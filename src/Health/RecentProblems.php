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
use Fflmonkey\Feed\Support\ErrorReference;

/**
 * The plugin's last 20 warnings and errors, scrubbed, a repeat counted on its first line, and the errors of the last day.
 */
final class RecentProblems {

    /** `{entries: list<{at, level, reference, message, count}>, errors: HourlyTally}`. Not autoloaded. */
    public const OPTION = 'fflmonkey_feed_recent_problems';

    /** The most entries kept. */
    public const CAP = 20;

    /** The levels kept. */
    private const LEVELS = ['warning', 'error'];

    /** The fields that do not tell one problem from another. */
    private const INCIDENTAL_FIELDS = ['at', 'reference', 'count'];

    /**
     * Keeps a warning or an error, scrubbed. Never throws: it runs inside the plugin's logging.
     *
     * @param string $level The line's level; `warning` and `error` are kept.
     * @param string $reference The line's reference.
     * @param string $message The line.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return void
     */
    public static function remember(string $level, string $reference, string $message, int $now): void {

        if (!in_array($level, self::LEVELS, true) || !function_exists('update_option')) {
            return;
        }

        try {
            $stored = self::stored();
            $entry  = [
                'at'        => gmdate('Y-m-d\TH:i:s\Z', $now),
                'level'     => $level,
                'reference' => ErrorReference::parse($reference),
                'message'   => LocalScrubber::make()->scrub($message),
                'count'     => 1,
            ];

            $stored['entries'] = self::ring($stored['entries'], $entry, self::CAP);

            if ($level === 'error') {
                $stored['errors'] = HourlyTally::add($stored['errors'], $now);
            }

            update_option(self::OPTION, $stored, false);
        } catch (Throwable $exception) {
            return;
        }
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
     * How many errors were written in the last 24 hours, each repeat counted.
     *
     * @param int $now The time, as a Unix timestamp.
     *
     * @return int The count.
     */
    public static function errorsInLastDay(int $now): int {

        return HourlyTally::total(self::stored()['errors'], $now);
    }

    /**
     * A ring of entries, oldest first: a repeat of a kept entry moves it last with its count raised and its time,
     * reference and words the newest; a new one goes last and the oldest goes past the cap. Two entries are the same
     * problem when their fields other than `at`, `reference` and `count` agree, digits in `message` masked. Pure.
     *
     * @param list<array<string,mixed>> $entries The entries kept.
     * @param array<string,mixed> $entry The new entry, with a `count`.
     * @param int $cap The most entries kept.
     *
     * @return list<array<string,mixed>> The entries.
     */
    public static function ring(array $entries, array $entry, int $cap): array {

        $identity = self::identity($entry);
        $kept     = [];

        foreach ($entries as $existing) {
            if (!is_array($existing)) {
                continue;
            }

            if (self::identity($existing) === $identity) {
                $entry['count'] = (int) ($existing['count'] ?? 1) + (int) $entry['count'];

                continue;
            }

            $kept[] = $existing;
        }

        $kept[] = $entry;

        return array_values(array_slice($kept, -max(1, $cap)));
    }

    /**
     * What tells a problem apart: every field but the incidental ones, digits in the message masked.
     *
     * @param array<string,mixed> $entry The entry.
     *
     * @return string The identity.
     */
    private static function identity(array $entry): string {

        $fields = array_diff_key($entry, array_flip(self::INCIDENTAL_FIELDS));

        if (isset($fields['message'])) {
            $fields['message'] = preg_replace('/\d+/', '#', (string) $fields['message']);
        }

        ksort($fields);

        return (string) json_encode($fields);
    }

    /**
     * The option as stored, every part in its shape.
     *
     * @return array{entries:list<array<string,mixed>>,errors:array<int|string,mixed>} The entries and the tally.
     */
    private static function stored(): array {

        $stored = get_option(self::OPTION, []);
        $stored = is_array($stored) ? $stored : [];

        return [
            'entries' => isset($stored['entries']) && is_array($stored['entries']) ? array_values(array_filter($stored['entries'], 'is_array')) : [],
            'errors'  => isset($stored['errors']) && is_array($stored['errors']) ? $stored['errors'] : [],
        ];
    }
}
