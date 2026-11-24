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

/**
 * When the last full health check ran and what `wp-cron.php` answered it, for the hourly check-in.
 */
final class LastCheck {

    /** `{at, loopback_cron_status}`. Not autoloaded. */
    public const OPTION = 'fflmonkey_feed_health_last_check';

    /**
     * Records a full check.
     *
     * @param int $now When it ran, as a Unix timestamp.
     * @param int|null $loopbackCronStatus What `wp-cron.php` answered, or null for no answer.
     *
     * @return void
     */
    public static function record(int $now, ?int $loopbackCronStatus): void {

        update_option(self::OPTION, ['at' => $now, 'loopback_cron_status' => $loopbackCronStatus], false);
    }

    /**
     * The last full check.
     *
     * @return array{at:int,loopback_cron_status:int|null}|null The check, or null before the first.
     */
    public static function read(): ?array {

        $last = get_option(self::OPTION, null);

        if (!is_array($last) || !isset($last['at']) || !is_int($last['at'])) {
            return null;
        }

        $status = $last['loopback_cron_status'] ?? null;

        return ['at' => $last['at'], 'loopback_cron_status' => is_int($status) ? $status : null];
    }
}
