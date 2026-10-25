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

namespace Fflmonkey\Feed\Sync\InitialSync;

/**
 * The time the walk records, in UTC.
 */
final class WalkClock {

    /**
     * Now, as the state stores it.
     *
     * @return string Y-m-d H:i:s in UTC.
     */
    public static function now(): string {

        return gmdate('Y-m-d H:i:s');
    }

    /**
     * A fresh identity for a walk: time-ordered, with random tail bytes so two starts in one second cannot collide.
     *
     * @return string The run id.
     */
    public static function mintRunId(): string {

        return sprintf('%s-%04x', gmdate('YmdHis'), random_int(0, 0xffff));
    }
}
