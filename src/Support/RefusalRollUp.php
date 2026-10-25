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

namespace Fflmonkey\Feed\Support;

/**
 * Counts refusals of one kind and says when to log them: the first at once, then at most one line an hour with the count since.
 */
final class RefusalRollUp {

    /** The shortest time between two lines for one kind of refusal. */
    public const WINDOW_SECONDS = 3600;

    /**
     * Counts one refusal against what was kept for its kind.
     *
     * @param mixed $kept What was kept for this kind: `since`, when its last line was written, and `pending`, the refusals counted since; anything else for none.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array{state: array{since: int, pending: int}, report: int, since: int|null} What to keep, how many refusals a line written now reports (0 for no line), and when the previous line was written (null for none).
     */
    public static function count($kept, int $now): array {

        $state = self::read($kept);

        if ($state === null) {
            return ['state' => ['since' => $now, 'pending' => 0], 'report' => 1, 'since' => null];
        }

        if ($now - $state['since'] < self::WINDOW_SECONDS) {
            return ['state' => ['since' => $state['since'], 'pending' => $state['pending'] + 1], 'report' => 0, 'since' => $state['since']];
        }

        return ['state' => ['since' => $now, 'pending' => 0], 'report' => $state['pending'] + 1, 'since' => $state['since']];
    }

    /**
     * The log line for refusals of one kind.
     *
     * @param string $subject What was refused, such as "Inbox delivery".
     * @param int $status The HTTP status answered.
     * @param string $code The error code answered.
     * @param string $message The message answered.
     * @param int $count How many refusals the line reports.
     * @param int|null $since When the previous line was written, or null for the first.
     *
     * @return string The line.
     */
    public static function line(string $subject, int $status, string $code, string $message, int $count, ?int $since): string {

        if ($since === null) {
            return sprintf('%s refused with %d %s: %s Further refusals with this code are counted and logged at most once an hour.', $subject, $status, $code, $message);
        }

        return sprintf(
            '%s refused with %d %s %d %s since %s: %s',
            $subject,
            $status,
            $code,
            $count,
            $count === 1 ? 'time' : 'times',
            gmdate('Y-m-d\\TH:i:s\\Z', $since),
            $message
        );
    }

    /**
     * What was kept, when it is well formed.
     *
     * @param mixed $kept What was kept.
     *
     * @return array{since: int, pending: int}|null The state, or null when there is none.
     */
    private static function read($kept): ?array {

        if (!is_array($kept) || !is_int($kept['since'] ?? null) || !is_int($kept['pending'] ?? null)) {
            return null;
        }

        return ['since' => $kept['since'], 'pending' => max(0, $kept['pending'])];
    }
}
