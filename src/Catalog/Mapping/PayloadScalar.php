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

namespace Fflmonkey\Feed\Catalog\Mapping;

/**
 * Reads one scalar out of a catalog payload, or nothing when it is not the expected shape.
 */
final class PayloadScalar {

    /**
     * The value when it is a string, otherwise an empty string.
     *
     * @param mixed $value The raw payload value.
     *
     * @return string The string, or '' for anything else.
     */
    public static function string($value): string {

        return is_string($value) ? $value : '';
    }

    /**
     * The value trimmed when it is a non-blank string, otherwise null.
     *
     * @param mixed $value The raw payload value.
     *
     * @return string|null The trimmed string, or null.
     */
    public static function stringOrNull($value): ?string {

        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }

    /**
     * The value as an integer: an int as is, a string of digits with an optional sign converted, anything else null.
     *
     * @param mixed $value The raw payload value.
     *
     * @return int|null The integer, or null.
     */
    public static function intOrNull($value): ?int {

        if (is_int($value)) {
            return $value;
        }

        if (is_string($value) && preg_match('/^-?\d+$/', trim($value)) === 1) {
            return (int) trim($value);
        }

        return null;
    }
}
