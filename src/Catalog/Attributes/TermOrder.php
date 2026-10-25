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

namespace Fflmonkey\Feed\Catalog\Attributes;

/**
 * The `order` term meta that sorts a filter value among its attribute's terms in natural order.
 */
final class TermOrder {

    /** The term meta WooCommerce sorts a custom-ordered attribute's terms by. */
    public const META_KEY = 'order';

    /**
     * The value's sort key: its leading number, or 0 for a value that starts with none. Pure.
     *
     * @param string $value The value.
     *
     * @return string The key, a decimal number as a string.
     */
    public static function key(string $value): string {

        if (preg_match('/^\s*(\d*\.?\d+)/', $value, $match) !== 1) {
            return '0';
        }

        $number = $match[1];

        return $number[0] === '.' ? '0' . $number : $number;
    }

    /**
     * The key that puts a new term after every other: one more than the highest whole order, or 0 when none has one. Pure.
     *
     * @param string|null $highest The highest `order` among the attribute's other terms, or null when none has one.
     *
     * @return string The key, a whole number as a string.
     */
    public static function after(?string $highest): string {

        if ($highest === null || !is_numeric($highest)) {
            return '0';
        }

        return (string) max(0, (int) floor((float) $highest) + 1);
    }
}
