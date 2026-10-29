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

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The script that fades the admin's native dialogs in and out, which the scripts opening them depend on.
 */
final class DialogMotion {

    /** The script's handle. */
    public const HANDLE = 'fflmonkey-feed-dialog-motion';

    /** The script. */
    private const SCRIPT = 'assets/js/dialog-motion.js';

    /**
     * Registers the script once, and names it for a script opening a dialog to depend on.
     *
     * @return string[] The handle, or none when the file does not ship.
     */
    public static function dependency(): array {

        $path = plugin_dir_path(PLUGIN_FILE) . self::SCRIPT;

        if (!is_readable($path)) {
            return [];
        }

        if (!wp_script_is(self::HANDLE, 'registered')) {
            wp_register_script(self::HANDLE, plugins_url(self::SCRIPT, PLUGIN_FILE), [], (string) filemtime($path), true);
        }

        return [self::HANDLE];
    }
}
