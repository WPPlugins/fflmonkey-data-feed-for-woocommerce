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

namespace Fflmonkey\Feed\Admin;

/**
 * The screen the admin URL asks for, passed on when it is well shaped.
 */
final class RequestedRoute {

    /** The query parameter, shared with WordPress and every other plugin's. */
    public const PARAM = 'ffl_tab';

    /** The shape of a route id. The plugin checks shape, never meaning. */
    public const PATTERN = '/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/';

    private const MAX_LENGTH = 64;

    /**
     * Reads the requested route from the query string.
     *
     * @return string The route id, or an empty string for Home.
     */
    public static function fromQuery(): string {

        // Read only to decide what to render; a string check first, since `?ffl_tab[]=x` is an array.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $route = isset($_GET[self::PARAM]) && is_string($_GET[self::PARAM]) ? sanitize_text_field(wp_unslash($_GET[self::PARAM])) : '';

        if ($route === '' || strlen($route) > self::MAX_LENGTH) {
            return '';
        }

        return preg_match(self::PATTERN, $route) === 1 ? $route : '';
    }
}
