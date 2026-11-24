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

namespace Fflmonkey\Feed\Health;

use Fflmonkey\Feed\Support\Settings;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The scrubber for this website: the plugin's secrets, and the WordPress, content and plugin directories.
 */
final class LocalScrubber {

    /**
     * A scrubber holding the secrets as they are now.
     *
     * @return LineScrubber The scrubber.
     */
    public static function make(): LineScrubber {

        return new LineScrubber(self::secrets(new Settings()), self::directories());
    }

    /**
     * The plugin's directory, with a trailing slash.
     *
     * @return string The directory.
     */
    public static function pluginDirectory(): string {

        return rtrim(str_replace('\\', '/', dirname(PLUGIN_FILE)), '/') . '/';
    }

    /**
     * The licence key, the API token and its random part, both webhook secrets and the install nonce.
     *
     * @param Settings $settings The plugin's settings.
     *
     * @return list<string> The values, empty ones included.
     */
    private static function secrets(Settings $settings): array {

        $token   = $settings->apiToken();
        $pipe    = strpos($token, '|');
        $secrets = array_merge([$settings->licenseKey(), $token], $settings->webhookSecrets());

        if ($pipe !== false) {
            $secrets[] = substr($token, $pipe + 1);
        }

        $nonce     = get_option(Settings::OPTION_INSTALL_NONCE, '');
        $secrets[] = is_string($nonce) ? $nonce : '';

        return $secrets;
    }

    /**
     * Each directory and its label: the plugin's, then `WP_CONTENT_DIR`, then `ABSPATH`.
     *
     * @return array<string,string> The directories.
     */
    private static function directories(): array {

        $directories = [self::pluginDirectory() => '{plugin}/'];

        if (defined('WP_CONTENT_DIR')) {
            $directories[(string) WP_CONTENT_DIR] = '{content}/';
        }

        if (defined('ABSPATH')) {
            $directories[(string) ABSPATH] = '{wp}/';
        }

        return $directories;
    }
}
