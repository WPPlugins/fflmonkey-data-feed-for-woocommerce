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

namespace Fflmonkey\Feed\Catalog\ImageLock;

use ActionScheduler_Store;

/**
 * Schedules the image lock's runs on Action Scheduler, counting pending runs only, never the one running.
 */
final class ImageLockQueue {

    public const HOOK = 'fflmonkey_feed_image_lock';

    public const GROUP = 'fflmonkey-feed';

    /**
     * Queues a run now, unless one is due by now.
     *
     * @return void
     */
    public function runSoon(): void {

        if (!function_exists('as_enqueue_async_action') || $this->isPendingBy(time())) {
            return;
        }

        as_enqueue_async_action(self::HOOK, [], self::GROUP);
    }

    /**
     * Queues a run at a time, unless one is due by then.
     *
     * @param int $timestamp When, as a Unix timestamp.
     *
     * @return void
     */
    public function runAt(int $timestamp): void {

        if (!function_exists('as_schedule_single_action') || $this->isPendingBy($timestamp)) {
            return;
        }

        as_schedule_single_action($timestamp, self::HOOK, [], self::GROUP);
    }

    /**
     * Whether a pending run is due at or before a time.
     *
     * @param int $timestamp The time, as a Unix timestamp.
     *
     * @return bool True when one is pending by then.
     */
    private function isPendingBy(int $timestamp): bool {

        if (!function_exists('as_get_scheduled_actions')) {
            return false;
        }

        $pending = as_get_scheduled_actions([
            'hook'         => self::HOOK,
            'group'        => self::GROUP,
            'status'       => ActionScheduler_Store::STATUS_PENDING,
            'date'         => $timestamp,
            'date_compare' => '<=',
            'per_page'     => 1,
        ], 'ids');

        return is_array($pending) && $pending !== [];
    }
}
