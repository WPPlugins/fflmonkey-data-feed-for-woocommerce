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

namespace Fflmonkey\Feed\Boot;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * Loads the translations the plugin ships in `languages/` when WordPress has none installed for the locale.
 */
final class Translations {

    public const DOMAIN = 'fflmonkey-data-feed-for-woocommerce';

    /**
     * Hooks the plugin's languages folder into WordPress's translation lookup.
     *
     * @return void
     */
    public static function register(): void {

        add_filter('lang_dir_for_domain', [self::class, 'directoryFor'], 10, 3);
    }

    /**
     * The plugin's languages folder, when WordPress found no installed translation and the plugin ships one.
     *
     * @param string|false $path The folder WordPress found for the domain, or false.
     * @param string $domain The text domain being loaded.
     * @param string $locale The locale being loaded.
     *
     * @return string|false The folder to load from.
     */
    public static function directoryFor($path, $domain, $locale) {

        if ($domain !== self::DOMAIN || $path !== false) {
            return $path;
        }

        $directory = plugin_dir_path(PLUGIN_FILE) . 'languages/';

        if (!is_readable($directory . self::DOMAIN . '-' . $locale . '.mo')) {
            return $path;
        }

        return $directory;
    }
}
