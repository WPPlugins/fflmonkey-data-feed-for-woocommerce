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
 * Money as decimal strings: validated, carried byte for byte, and never cast to a float.
 */
final class Money {

    /** An optional sign, digits, and an optional fractional part. */
    private const PATTERN = '/^-?\d+(\.\d+)?$/';

    /**
     * Whether the value is a decimal money string the plugin handles.
     *
     * @param mixed $value The value to check.
     *
     * @return bool True for a string of digits with an optional sign and fraction, false for anything else.
     */
    public static function isValid($value): bool {

        if (!is_string($value)) {
            return false;
        }

        return $value !== '' && preg_match(self::PATTERN, $value) === 1;
    }

    /**
     * The value exactly as given, trimmed, or null when there is none.
     *
     * @param string|null $value The money string from the backend.
     *
     * @return string|null The same digits, or null for null and blank.
     *
     * @throws InvalidArgumentException When the value is not a decimal money string.
     */
    public static function exact(?string $value): ?string {

        if ($value === null) {
            return null;
        }

        $value = trim($value);

        if ($value === '') {
            return null;
        }

        if (!self::isValid($value)) {
            throw new InvalidArgumentException(
                sprintf('Not a decimal money string: %s', var_export($value, true))
            );
        }

        return $value;
    }

    /**
     * The value at a fixed number of decimal places, rounded half-up by string arithmetic.
     *
     * @param string|null $value The money string.
     * @param int $decimals The decimal places to keep.
     *
     * @return string|null The rounded value, or null for null.
     *
     * @throws InvalidArgumentException When the value is not a decimal money string, or the places are negative.
     */
    public static function normalize(?string $value, int $decimals = 2): ?string {

        if ($value === null) {
            return null;
        }

        $value = trim($value);

        if (!self::isValid($value)) {
            throw new InvalidArgumentException(
                sprintf('Not a decimal money string: %s', var_export($value, true))
            );
        }

        if ($decimals < 0) {
            throw new InvalidArgumentException('Decimal places cannot be negative.');
        }

        return DecimalArithmetic::round($value, $decimals);
    }

    /**
     * Whether the value is zero at any precision ("0", "0.00", "-0.0").
     *
     * @param string|null $value The money string.
     *
     * @return bool True for zero, false for any other value, null or an invalid string.
     */
    public static function isZero(?string $value): bool {

        if ($value === null || !self::isValid(trim($value))) {
            return false;
        }

        return preg_match('/[1-9]/', $value) !== 1;
    }

    /**
     * Compares two money strings exactly, at whichever scale is the wider.
     *
     * @param string $left The first money string.
     * @param string $right The second money string.
     *
     * @return int -1 when left is lower, 0 when equal, 1 when higher.
     *
     * @throws InvalidArgumentException When either value is not a decimal money string.
     */
    public static function compare(string $left, string $right): int {

        $scale = max(DecimalArithmetic::scaleOf($left), DecimalArithmetic::scaleOf($right));

        return DecimalArithmetic::compare(
            (string) self::normalize($left, $scale),
            (string) self::normalize($right, $scale)
        );
    }
}
