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

namespace Fflmonkey\Feed\Admin\Setup;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The connect screens' stylesheet, printed where a screen in their frame starts on a connected store's page, which enqueues it only for setup.
 */
final class ConnectStylesheet {

    private const HANDLE = 'fflmonkey-feed-connect';

    private const PATH = 'assets/css/connect.css';

    /**
     * Prints the stylesheet once, when the file ships.
     *
     * @return void
     */
    public static function print(): void {

        $dir = plugin_dir_path(PLUGIN_FILE);

        if (!is_readable($dir . self::PATH)) {
            return;
        }

        wp_register_style(self::HANDLE, plugins_url(self::PATH, PLUGIN_FILE), [], (string) filemtime($dir . self::PATH));
        wp_print_styles(self::HANDLE);
    }
}
