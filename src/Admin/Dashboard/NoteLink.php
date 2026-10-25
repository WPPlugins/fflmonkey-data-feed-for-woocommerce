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

namespace Fflmonkey\Feed\Admin\Dashboard;

use Fflmonkey\Feed\Admin\RequestedRoute;

/**
 * Where an attention item's link goes from the Dashboard: an outside page as given, a screen as the plugin page opened on it.
 */
final class NoteLink {

    /**
     * The link for an item's call to action.
     *
     * @param mixed $cta The item's `cta`: a `label` with an outside `href` or a screen path `to`.
     * @param string $home The plugin's page.
     *
     * @return string The address, or the plugin page when the item names nowhere usable.
     */
    public static function url($cta, string $home): string {

        if (!is_array($cta)) {
            return $home;
        }

        if (isset($cta['href']) && is_string($cta['href']) && preg_match('#^https://#', $cta['href']) === 1) {
            return $cta['href'];
        }

        $route = isset($cta['to']) && is_string($cta['to']) ? str_replace('/', '.', trim($cta['to'], '/')) : '';

        if ($route === '' || preg_match(RequestedRoute::PATTERN, $route) !== 1) {
            return $home;
        }

        return $home . (strpos($home, '?') === false ? '?' : '&') . RequestedRoute::PARAM . '=' . rawurlencode($route);
    }
}
