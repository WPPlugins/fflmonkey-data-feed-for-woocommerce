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
 * Exact arithmetic on decimal digit strings: half-up rounding to a scale, and comparison. No floats.
 */
final class DecimalArithmetic {

    /**
     * The number of digits after the decimal point.
     *
     * @param string $value A decimal string.
     *
     * @return int The digits after the point, 0 when there is no point.
     */
    public static function scaleOf(string $value): int {

        $point = strpos($value, '.');

        return $point === false ? 0 : strlen($value) - $point - 1;
    }

    /**
     * The value rounded half-up to a number of decimal places, with zero never signed.
     *
     * @param string $value A valid, trimmed decimal string.
     * @param int $decimals The decimal places to keep, zero or more.
     *
     * @return string The rounded value, padded to the places asked for.
     */
    public static function round(string $value, int $decimals): string {

        $isNegative = str_starts_with($value, '-');
        $unsigned   = $isNegative ? (string) substr($value, 1) : $value;

        [$whole, $fraction] = self::split($unsigned);

        $magnitude = strlen($fraction) <= $decimals
            ? self::join($whole, str_pad($fraction, $decimals, '0'), $decimals)
            : self::roundedMagnitude($whole, $fraction, $decimals);

        return self::applySign($magnitude, $isNegative);
    }

    /**
     * Compares two decimal strings of the same scale.
     *
     * @param string $left The first decimal string.
     * @param string $right The second decimal string.
     *
     * @return int -1 when left is lower, 0 when equal, 1 when higher.
     */
    public static function compare(string $left, string $right): int {

        if ($left === $right) {
            return 0;
        }

        $isLeftNegative  = str_starts_with($left, '-');
        $isRightNegative = str_starts_with($right, '-');

        if ($isLeftNegative !== $isRightNegative) {
            return $isLeftNegative ? -1 : 1;
        }

        $magnitude = self::compareUnsigned(
            $isLeftNegative ? (string) substr($left, 1) : $left,
            $isRightNegative ? (string) substr($right, 1) : $right
        );

        return $isLeftNegative ? -$magnitude : $magnitude;
    }

    /**
     * The magnitude rounded on the first dropped digit, with the carry taken into the whole part.
     *
     * @param string $whole The digits before the point.
     * @param string $fraction The digits after the point, more than the places to keep.
     * @param int $decimals The decimal places to keep.
     *
     * @return string The rounded unsigned value.
     */
    private static function roundedMagnitude(string $whole, string $fraction, int $decimals): string {

        $digits = $whole . (string) substr($fraction, 0, $decimals);

        if ($fraction[$decimals] >= '5') {
            $digits = self::incrementDigits($digits);
        }

        if ($decimals === 0) {
            return self::join($digits, '', 0);
        }

        $newWhole    = strlen($digits) > $decimals ? (string) substr($digits, 0, -$decimals) : '0';
        $newFraction = str_pad((string) substr($digits, -$decimals), $decimals, '0', STR_PAD_LEFT);

        return self::join($newWhole, $newFraction, $decimals);
    }

    /**
     * Compares two unsigned decimal strings of the same scale.
     *
     * @param string $left The first unsigned decimal string.
     * @param string $right The second unsigned decimal string.
     *
     * @return int -1, 0 or 1.
     */
    private static function compareUnsigned(string $left, string $right): int {

        [$leftWhole, $leftFraction]   = self::split($left);
        [$rightWhole, $rightFraction] = self::split($right);

        $leftWhole  = ltrim($leftWhole, '0');
        $rightWhole = ltrim($rightWhole, '0');

        if (strlen($leftWhole) !== strlen($rightWhole)) {
            return strlen($leftWhole) <=> strlen($rightWhole);
        }

        return ($leftWhole <=> $rightWhole) ?: ($leftFraction <=> $rightFraction);
    }

    /**
     * The whole and fractional digits of an unsigned decimal string.
     *
     * @param string $value The unsigned decimal string.
     *
     * @return array{0:string,1:string} The whole digits, and the fraction digits ('' when there is no point).
     */
    private static function split(string $value): array {

        return str_contains($value, '.')
            ? explode('.', $value, 2)
            : [$value, ''];
    }

    /**
     * The whole and fractional digits as one unsigned decimal string, leading zeros dropped.
     *
     * @param string $whole The whole digits.
     * @param string $fraction The fraction digits, already padded.
     * @param int $decimals The decimal places; 0 leaves the point out.
     *
     * @return string The joined value.
     */
    private static function join(string $whole, string $fraction, int $decimals): string {

        $whole = ltrim($whole, '0');

        if ($whole === '') {
            $whole = '0';
        }

        return $decimals === 0 ? $whole : $whole . '.' . $fraction;
    }

    /**
     * The magnitude with its minus sign back, except on zero.
     *
     * @param string $magnitude The unsigned decimal string.
     * @param bool $isNegative Whether the value was negative.
     *
     * @return string The signed value, or the magnitude when it is zero or was not negative.
     */
    private static function applySign(string $magnitude, bool $isNegative): string {

        if (!$isNegative || preg_match('/[1-9]/', $magnitude) !== 1) {
            return $magnitude;
        }

        return '-' . $magnitude;
    }

    /**
     * One added to a string of digits, carrying left and growing when needed ("099" to "100", "9" to "10").
     *
     * @param string $digits The digits.
     *
     * @return string The incremented digits.
     */
    private static function incrementDigits(string $digits): string {

        for ($position = strlen($digits) - 1; $position >= 0; $position--) {
            if ($digits[$position] !== '9') {
                $digits[$position] = (string) ((int) $digits[$position] + 1);

                return $digits;
            }

            $digits[$position] = '0';
        }

        return '1' . $digits;
    }
}
