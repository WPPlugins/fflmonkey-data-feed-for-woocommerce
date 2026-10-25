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

namespace Fflmonkey\Feed\Admin\ProductBoxes\History;

/**
 * The `price_rounding` setting as the backend applies it, for a sentence: none, an ending rounded up to, the dollar, or a step rounded to the nearest of. Read as text, never a float. Pure.
 */
final class RoundingRule {

    /**
     * What the rule is.
     *
     * @param mixed $value The setting's value, in any type.
     *
     * @return array{kind: string, figure: string} `none`, `ending` with its cents ("99"), `dollar`, or `step` with its amount ("5").
     */
    public static function describe($value): array {

        $text = is_int($value) || is_float($value) ? (string) $value : (is_string($value) ? trim($value) : '');

        if (preg_match('/^(\d+)(?:\.(\d+))?$/', $text, $parts) !== 1) {
            return ['kind' => 'none', 'figure' => ''];
        }

        $whole    = ltrim($parts[1], '0');
        $fraction = rtrim($parts[2] ?? '', '0');

        if ($whole === '' && $fraction === '') {
            return ['kind' => 'none', 'figure' => ''];
        }

        if ($whole === '') {
            return ['kind' => 'ending', 'figure' => self::cents($fraction)];
        }

        if ($whole === '1' && $fraction === '') {
            return ['kind' => 'dollar', 'figure' => ''];
        }

        return ['kind' => 'step', 'figure' => $fraction === '' ? $whole : $whole . '.' . $fraction];
    }

    /**
     * An ending's cents, rounded half up to two digits.
     *
     * @param string $fraction The digits after the point, without trailing zeros.
     *
     * @return string Two digits.
     */
    private static function cents(string $fraction): string {

        $padded = str_pad($fraction, 3, '0');
        $cents  = (int) substr($padded, 0, 2) + ((int) $padded[2] >= 5 ? 1 : 0);

        return str_pad((string) $cents, 2, '0', STR_PAD_LEFT);
    }
}
