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

/**
 * The `/plugin/token` request's body: the licence key, the admin address, the platform, this plugin's version, and the add-ons' versions when there are any.
 */
final class TokenBody {

    /**
     * Builds the body.
     *
     * @param string $licenseKey The licence key.
     * @param string $domain The admin address, `admin_url()`.
     * @param string $pluginVersion This plugin's version.
     * @param array<string, string> $addons Each add-on's version by its name, or none.
     *
     * @return array<string, mixed> The body, with `addons` only when an add-on reported its version.
     */
    public static function build(string $licenseKey, string $domain, string $pluginVersion, array $addons): array {

        $body = [
            'license_key'    => $licenseKey,
            'domain'         => $domain,
            'platform'       => 'woocommerce',
            'plugin_version' => $pluginVersion,
        ];

        if ($addons === []) {
            return $body;
        }

        $body['addons'] = $addons;

        return $body;
    }
}
