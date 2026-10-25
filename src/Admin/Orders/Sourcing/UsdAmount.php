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

namespace Fflmonkey\Feed\Admin\Orders\Sourcing;

/**
 * A decimal string from the backend as dollars, without a float. Pure.
 */
final class UsdAmount {

    /**
     * Formats an amount: "1234.5" is "$1,234.50".
     *
     * @param mixed $amount The amount, a decimal string.
     *
     * @return string The dollars, or an empty string when the value is not a decimal.
     */
    public static function format($amount): string {

        if (!is_string($amount) || preg_match('/^(\d+)(?:\.(\d{1,2}))?$/', $amount, $parts) !== 1) {
            return '';
        }

        $whole = ltrim($parts[1], '0');
        $cents = str_pad($parts[2] ?? '', 2, '0');

        return '$' . self::groupThousands($whole === '' ? '0' : $whole) . '.' . $cents;
    }

    /**
     * Formats an amount that may be below zero: "-5" is "-$5.00".
     *
     * @param mixed $amount The amount, a decimal string, signed or not.
     *
     * @return string The dollars, or an empty string when the value is not a decimal.
     */
    public static function balance($amount): string {

        $cents = Cents::fromDecimal($amount);

        if ($cents === null) {
            return '';
        }

        $dollars = self::format(Cents::toDecimal(abs($cents)));

        return $cents < 0 ? '-' . $dollars : $dollars;
    }

    /**
     * Formats a change to a total with its sign: "6.8" is "+$6.80", "-12" is "-$12.00", zero is "$0.00".
     *
     * @param mixed $amount The change, a decimal string, signed or not.
     *
     * @return string The dollars, or an empty string when the value is not a decimal.
     */
    public static function difference($amount): string {

        $cents = Cents::fromDecimal($amount);

        if ($cents === null) {
            return '';
        }

        $dollars = self::format(Cents::toDecimal(abs($cents)));

        if ($cents === 0) {
            return $dollars;
        }

        return ($cents > 0 ? '+' : '-') . $dollars;
    }

    /**
     * Puts a comma between every three digits.
     *
     * @param string $digits The whole dollars.
     *
     * @return string The grouped digits.
     */
    private static function groupThousands(string $digits): string {

        return strrev(implode(',', str_split(strrev($digits), 3)));
    }
}
