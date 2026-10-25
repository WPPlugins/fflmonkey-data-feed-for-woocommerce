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
 * How the log writes money and lists: a price with its dollar sign or "none", and "a, b, and c" as WordPress joins a list.
 */
final class LogFormat {

    /**
     * A price with its dollar sign, or "none".
     *
     * @param string|null $value The price, a decimal string.
     *
     * @return string The words.
     */
    public static function money(?string $value): string {

        return $value === null ? __('none', 'fflmonkey-data-feed-for-woocommerce') : '$' . $value;
    }

    /**
     * Several items as one phrase.
     *
     * @param list<string> $items The items.
     *
     * @return string The phrase.
     */
    public static function listOf(array $items): string {

        return (string) wp_sprintf_l('%l', $items);
    }
}
