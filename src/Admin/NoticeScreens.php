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
 * The wp-admin screens the plugin's notices show on: the Dashboard, Plugins and the plugin's own pages.
 */
final class NoticeScreens {

    /** Core's screen ids for the Dashboard and the Plugins screen. */
    private const CORE_SCREEN_IDS = ['dashboard', 'plugins'];

    /**
     * Whether the screen WordPress is loading shows the plugin's notices.
     *
     * @param mixed $screen The `WP_Screen` that `current_screen` passes.
     *
     * @return bool
     */
    public static function isNoticeScreen($screen): bool {

        $screenId = is_object($screen) && isset($screen->id) && is_string($screen->id) ? $screen->id : '';

        return self::shows($screenId, CoreUpdateNag::currentPage());
    }

    /**
     * Whether a screen shows the plugin's notices.
     *
     * @param string $screenId The current screen's id.
     * @param string $page The `page` request variable, or an empty string.
     *
     * @return bool
     */
    public static function shows(string $screenId, string $page): bool {

        return in_array($screenId, self::CORE_SCREEN_IDS, true) || CoreUpdateNag::ownsPage($page);
    }
}
