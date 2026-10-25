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

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped
// phpcs:disable WordPress.PHP.DevelopmentFunctions.error_log_var_export

use InvalidArgumentException;

/**
 * Outbox cursors compared as exact digit strings, so a bigint never touches a float.
 */
final class Cursor {

    /** Non-negative integers only. */
    private const PATTERN = '/^\d+$/';

    /**
     * Whether the value is a cursor that can be compared.
     *
     * @param mixed $value The value to check.
     *
     * @return bool True for a non-negative int or a string of digits, false for anything else.
     */
    public static function isValid($value): bool {

        if (is_int($value)) {
            return $value >= 0;
        }

        if (!is_string($value)) {
            return false;
        }

        $value = trim($value);

        return $value !== '' && preg_match(self::PATTERN, $value) === 1;
    }

    /**
     * Compares two cursors exactly: by digit length, then lexicographically.
     *
     * @param mixed $left The first cursor.
     * @param mixed $right The second cursor.
     *
     * @return int -1 when left is lower, 0 when equal, 1 when higher.
     *
     * @throws InvalidArgumentException When either side is not a valid cursor.
     */
    public static function compare($left, $right): int {

        $leftDigits  = self::canonical($left);
        $rightDigits = self::canonical($right);

        if (strlen($leftDigits) !== strlen($rightDigits)) {
            return strlen($leftDigits) <=> strlen($rightDigits);
        }

        return $leftDigits <=> $rightDigits;
    }

    /**
     * Whether an incoming cursor is at or below the high-water mark already applied.
     *
     * @param mixed $incoming The event's cursor.
     * @param mixed $lastApplied The highest cursor applied so far, or null or '' when none.
     *
     * @return bool True when the event is stale; false when it is newer, when nothing was applied yet, or when either cursor is unusable.
     */
    public static function isStale($incoming, $lastApplied): bool {

        if ($lastApplied === null || $lastApplied === '' || !self::isValid($lastApplied)) {
            return false;
        }

        if (!self::isValid($incoming)) {
            return false;
        }

        return self::compare($incoming, $lastApplied) <= 0;
    }

    /**
     * The higher of two cursors, in canonical form.
     *
     * @param mixed $left The first cursor.
     * @param mixed $right The second cursor.
     *
     * @return string The higher cursor; the valid one when only one is valid.
     *
     * @throws InvalidArgumentException When neither cursor is valid.
     */
    public static function highest($left, $right): string {

        if (!self::isValid($left)) {
            return self::canonical($right);
        }

        if (!self::isValid($right)) {
            return self::canonical($left);
        }

        return self::compare($left, $right) >= 0 ? self::canonical($left) : self::canonical($right);
    }

    /**
     * The cursor as a trimmed digit string without leading zeros, so "007", 7 and "7" are all "7".
     *
     * @param mixed $value The cursor.
     *
     * @return string The canonical digits.
     *
     * @throws InvalidArgumentException When the value is not a valid cursor.
     */
    public static function canonical($value): string {

        if (!self::isValid($value)) {
            throw new InvalidArgumentException(
                sprintf('Not a valid cursor: %s', var_export($value, true))
            );
        }

        $digits = ltrim(trim((string) $value), '0');

        return $digits === '' ? '0' : $digits;
    }
}
