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

namespace Fflmonkey\Feed\Connect;

use Fflmonkey\Feed\Support\Settings;

/**
 * The backend's origin: configured, pinned in wp-config.php, or the shipped default.
 */
final class BackendOrigin {

    private const DEFAULT_ORIGIN = 'https://backend.fflmonkey.com';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Resolves the origin from the plugin's settings.
     *
     * @param Settings $settings Where the configured API base is read from.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * The origin with no trailing slash.
     *
     * @return string The configured origin, else the pinned one, else the default.
     */
    public function value(): string {

        $configured = $this->settings->apiBase();

        if ($configured !== '') {
            return (string) preg_replace('#/api/v1$#', '', $configured);
        }

        $pinned = self::pinned();

        if ($pinned !== null) {
            return $pinned;
        }

        return self::DEFAULT_ORIGIN;
    }

    /**
     * The origin `FFLMONKEY_BACKEND_URL` pins, when it is set to one.
     *
     * @return string|null The pinned origin with no trailing slash, or null when the constant is absent or blank.
     */
    private static function pinned(): ?string {

        if (!defined('FFLMONKEY_BACKEND_URL') || !is_string(constant('FFLMONKEY_BACKEND_URL'))) {
            return null;
        }

        $pinned = trim((string) constant('FFLMONKEY_BACKEND_URL'));

        if ($pinned === '') {
            return null;
        }

        return rtrim($pinned, '/');
    }
}
