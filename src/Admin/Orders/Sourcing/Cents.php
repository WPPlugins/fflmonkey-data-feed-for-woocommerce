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

use Fflmonkey\Feed\Support\Money;
use Fflmonkey\Feed\Support\DecimalArithmetic;

/**
 * Two-decimal amounts as whole cents, so they add and subtract exactly without a float. Pure.
 */
final class Cents {

    /**
     * A stored amount at two decimals, rounded half-up on its digits: "33.3333333" is "33.33".
     *
     * @param mixed $amount The amount as WooCommerce stores it, a decimal string or a whole number.
     *
     * @return string The amount, two decimals; empty when it is not a decimal.
     */
    public static function twoPlaces($amount): string {

        $decimal = is_int($amount) ? (string) $amount : $amount;

        if (!is_string($decimal) || !Money::isValid(trim($decimal))) {
            return '';
        }

        return DecimalArithmetic::round(trim($decimal), 2);
    }

    /**
     * The cents in a decimal string: "1234.5" is 123450, "-6.8" is -680.
     *
     * @param mixed $amount The amount, a decimal string with at most two decimals.
     *
     * @return int|null The cents, or null when the value is not such a decimal.
     */
    public static function fromDecimal($amount): ?int {

        if (!is_string($amount) || preg_match('/^(-?)(\d+)(?:\.(\d{1,2}))?$/', $amount, $parts) !== 1) {
            return null;
        }

        $cents = (int) $parts[2] * 100 + (int) str_pad($parts[3] ?? '', 2, '0');

        return $parts[1] === '-' ? -$cents : $cents;
    }

    /**
     * The decimal string for some cents: 123450 is "1234.50", -680 is "-6.80".
     *
     * @param int $cents The cents.
     *
     * @return string The amount, two decimals.
     */
    public static function toDecimal(int $cents): string {

        $magnitude = abs($cents);
        $decimal   = intdiv($magnitude, 100) . '.' . str_pad((string) ($magnitude % 100), 2, '0', STR_PAD_LEFT);

        return $cents < 0 ? '-' . $decimal : $decimal;
    }
}
