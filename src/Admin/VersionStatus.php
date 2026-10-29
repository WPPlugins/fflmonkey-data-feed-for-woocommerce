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
 * What the foot of the plugin's page says about the installed version.
 */
final class VersionStatus {

    /**
     * Compares the installed version with the newest release FFL Monkey named.
     *
     * @param string $installed This plugin's version.
     * @param string|null $latest The newest released version, or null when none was named.
     *
     * @return array{version: string, is_newest: bool, newer: string} The installed version, whether it is the newest, and the newer version when one is out.
     */
    public static function describe(string $installed, ?string $latest): array {

        if ($latest === null || preg_match('/^\d+\.\d+\.\d+$/', $latest) !== 1) {
            return ['version' => $installed, 'is_newest' => false, 'newer' => ''];
        }

        if (version_compare($installed, $latest, '>=')) {
            return ['version' => $installed, 'is_newest' => true, 'newer' => ''];
        }

        return ['version' => $installed, 'is_newest' => false, 'newer' => $latest];
    }
}
