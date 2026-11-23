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

/**
 * The newest release WordPress offered this website, and when the website first saw it.
 */
final class ReleaseSighting {

    /**
     * A stored sighting read back, any other shape as none.
     *
     * @param mixed $stored What the option holds.
     *
     * @return array{version: string, first_seen: int} The version and the time it was first seen, or '' and 0.
     */
    public static function read($stored): array {

        if (!is_array($stored) || !is_string($stored['version'] ?? null) || !is_int($stored['first_seen'] ?? null)) {
            return ['version' => '', 'first_seen' => 0];
        }

        return ['version' => $stored['version'], 'first_seen' => $stored['first_seen']];
    }

    /**
     * The sighting once WordPress offers a version: a version seen before keeps its first time, a new one starts now.
     *
     * @param array{version: string, first_seen: int} $sighting The sighting so far.
     * @param string $offered The version WordPress offers, or '' when it offers none.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array{version: string, first_seen: int} The sighting.
     */
    public static function observe(array $sighting, string $offered, int $now): array {

        if ($offered === '' || $offered === $sighting['version']) {
            return $sighting;
        }

        return ['version' => $offered, 'first_seen' => $now];
    }
}
