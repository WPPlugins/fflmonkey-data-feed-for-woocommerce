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

namespace Fflmonkey\Feed\Sync\Heartbeat;

/**
 * The check-in's hourly event on WP-Cron.
 */
final class HeartbeatSchedule {

    /** The hook's name before the plugin was renamed; stores that ran that build still have it scheduled. */
    private const LEGACY_HOOK = 'fflplugin_feed_heartbeat';

    /**
     * Schedules the hourly event unless it is already there, and clears the legacy one.
     *
     * @return void
     */
    public static function schedule(): void {

        if (!wp_next_scheduled(Heartbeat::HOOK)) {
            wp_schedule_event(time() + 300, 'hourly', Heartbeat::HOOK);
        }

        if (wp_next_scheduled(self::LEGACY_HOOK)) {
            wp_clear_scheduled_hook(self::LEGACY_HOOK);
        }
    }

    /**
     * Removes the hourly event.
     *
     * @return void
     */
    public static function unschedule(): void {

        $timestamp = wp_next_scheduled(Heartbeat::HOOK);

        if ($timestamp !== false) {
            wp_unschedule_event($timestamp, Heartbeat::HOOK);
        }
    }
}
