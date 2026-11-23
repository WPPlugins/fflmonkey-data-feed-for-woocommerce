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
 * Later on the out-of-date dialog: hidden for a day, for the user who pressed it.
 */
final class UpdateLater {

    /** Until when the dialog stays hidden, as a Unix timestamp. */
    public const META = 'fflmonkey_feed_update_later_until';

    /**
     * Until when the dialog stays hidden for a user.
     *
     * @param int $userId The user.
     *
     * @return int The Unix timestamp, or 0 when it is not hidden.
     */
    public function until(int $userId): int {

        $until = get_user_meta($userId, self::META, true);

        return is_numeric($until) ? (int) $until : 0;
    }

    /**
     * Hides the dialog from a user for a day.
     *
     * @param int $userId The user.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return void
     */
    public function postpone(int $userId, int $now): void {

        update_user_meta($userId, self::META, $now + UpdateWarning::DAY);
    }
}
