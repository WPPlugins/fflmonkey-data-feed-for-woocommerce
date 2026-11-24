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

namespace Fflmonkey\Feed\Addons;

/**
 * The add-ons' versions the `/plugin/token` request carries, narrowed to short names and short version strings.
 */
final class AddonVersions {

    /** An add-on's name: lower case, a letter first, at most 32 characters. */
    private const NAME_PATTERN = '/^[a-z][a-z0-9_]{0,31}$/D';

    /** A version: letters, digits, dots, plus and minus signs, at most 32 characters. */
    private const VERSION_PATTERN = '/^[0-9A-Za-z][0-9A-Za-z.+-]{0,31}$/D';

    private const MAX_ADDONS = 8;

    /**
     * The versions an add-on answered: each a well-formed name and version, sorted by name, at most eight.
     *
     * @param mixed $reported What the filter answered.
     *
     * @return array<string, string> Each version by the add-on's name.
     */
    public static function narrow($reported): array {

        if (!is_array($reported)) {
            return [];
        }

        $versions = [];

        foreach ($reported as $name => $version) {
            if (!is_string($name) || !is_string($version)) {
                continue;
            }

            if (preg_match(self::NAME_PATTERN, $name) !== 1 || preg_match(self::VERSION_PATTERN, $version) !== 1) {
                continue;
            }

            $versions[$name] = $version;
        }

        ksort($versions, SORT_STRING);

        return array_slice($versions, 0, self::MAX_ADDONS, true);
    }
}
