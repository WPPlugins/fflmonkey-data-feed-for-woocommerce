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
 * How the plugin lays out a product's attributes, folded into the filter list version so a new layout starts one attribute pass.
 */
final class AttributeLayout {

    /** 1: "Availability: In store". */
    public const VERSION = '1';

    /**
     * A filter list version with the layout folded in.
     *
     * @param mixed $version The version as the backend sent it.
     *
     * @return mixed The folded version, or the value unchanged when it is not a version.
     */
    public static function fold($version) {

        if (!is_string($version) || $version === '') {
            return $version;
        }

        return $version . '+layout' . self::VERSION;
    }

    /**
     * A list read from the backend, its version folded.
     *
     * @param FilterList $list The list read.
     *
     * @return FilterList The same filters under the folded version, or the list unchanged when none is known.
     */
    public static function foldList(FilterList $list): FilterList {

        if (!$list->isKnown()) {
            return $list;
        }

        return $list->withVersion((string) self::fold($list->version()));
    }
}
