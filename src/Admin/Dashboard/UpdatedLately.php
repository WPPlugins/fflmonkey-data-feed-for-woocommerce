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

namespace Fflmonkey\Feed\Admin\Dashboard;

/**
 * How many of the store's products the backend says changed in the last 24 hours, from the last heartbeat.
 */
final class UpdatedLately {

    /** The stored heartbeat's key. */
    public const KEY = 'products_updated_24h';

    /**
     * Reads the count from the stored heartbeat.
     *
     * @param mixed $lastHeartbeat The stored heartbeat, or anything else when none was recorded.
     *
     * @return int|null The count, or null when the last heartbeat did not carry one.
     */
    public static function fromHeartbeat($lastHeartbeat): ?int {

        if (!is_array($lastHeartbeat) || !isset($lastHeartbeat[self::KEY]) || !is_int($lastHeartbeat[self::KEY])) {
            return null;
        }

        return max(0, $lastHeartbeat[self::KEY]);
    }
}
