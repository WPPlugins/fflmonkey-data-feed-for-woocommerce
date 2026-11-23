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

namespace Fflmonkey\Feed\Admin\Updates;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * WordPress's automatic updates switch for this plugin, read and turned on as the Plugins page does.
 */
final class AutoUpdateSetting {

    /** WordPress's list of plugins that update themselves. */
    public const OPTION = 'auto_update_plugins';

    /**
     * @readonly
     *
     * @var string
     */
    private $basename;

    /**
     * @param string $basename The plugin's file, relative to the plugins folder.
     */
    public function __construct(string $basename) {

        $this->basename = $basename;
    }

    /**
     * The switch for this plugin.
     *
     * @return self The setting.
     */
    public static function forThisPlugin(): self {

        return new self(plugin_basename(PLUGIN_FILE));
    }

    /**
     * The plugin's file, relative to the plugins folder, as WordPress's update data and list name it.
     *
     * @return string The basename.
     */
    public function basename(): string {

        return $this->basename;
    }

    /**
     * Whether WordPress's list holds the plugin.
     *
     * @return bool True when the plugin is switched on.
     */
    public function isOn(): bool {

        return in_array($this->basename, (array) get_site_option(self::OPTION, []), true);
    }

    /**
     * Whether WordPress lets the plugin update itself: the host allows plugins to, and the plugin sits in the plugins folder.
     *
     * @return bool True when the switch can be turned on.
     */
    public function isAllowed(): bool {

        if (!self::hostAllows()) {
            return false;
        }

        return is_file(trailingslashit(WP_PLUGIN_DIR) . $this->basename);
    }

    /**
     * Whether WordPress installs the plugin's releases by itself: it is on the list and the host allows it.
     *
     * @return bool True when automatic updates are on for the plugin.
     */
    public function isAutomatic(): bool {

        return $this->isOn() && self::hostAllows();
    }

    /**
     * Turns the switch on the way core's "Enable auto-updates" link does (`wp_ajax_toggle_auto_updates`).
     *
     * @return void
     */
    public function switchOn(): void {

        $installed = self::installedPlugins();

        if (!in_array($this->basename, $installed, true)) {
            return;
        }

        $autoUpdates   = (array) get_site_option(self::OPTION, []);
        $autoUpdates[] = $this->basename;
        $autoUpdates   = array_unique($autoUpdates);
        $autoUpdates   = array_intersect($autoUpdates, $installed);

        update_site_option(self::OPTION, $autoUpdates);
    }

    /**
     * Whether the host lets plugins update themselves (`plugins_auto_update_enabled`, background updates on).
     *
     * @return bool True when it does.
     */
    private static function hostAllows(): bool {

        self::loadAdminFunctions();

        return (bool) wp_is_auto_update_enabled_for_type('plugin');
    }

    /**
     * The plugins WordPress lists on its Plugins page, by file.
     *
     * @return string[] Each plugin's basename.
     */
    private static function installedPlugins(): array {

        self::loadAdminFunctions();

        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress's own filter, read as its toggle reads it.
        return array_map('strval', array_keys((array) apply_filters('all_plugins', get_plugins())));
    }

    /**
     * Loads the admin functions this reads, which a request outside wp-admin does not have.
     *
     * @return void
     */
    private static function loadAdminFunctions(): void {

        if (!function_exists('wp_is_auto_update_enabled_for_type')) {
            require_once ABSPATH . 'wp-admin/includes/update.php';
        }

        if (!function_exists('get_plugins')) {
            require_once ABSPATH . 'wp-admin/includes/plugin.php';
        }
    }
}
