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

namespace Fflmonkey\Feed\Catalog\Visibility;

use ActionScheduler_Store;

/**
 * Queues the catalog visibility's runs on Action Scheduler, ahead of the event lanes, one pending at most.
 */
final class VisibilityQueue {

    public const HOOK = 'fflmonkey_feed_catalog_visibility';

    public const GROUP = 'fflmonkey-feed';

    /** The licence lane's priority, so a backlog of events does not hold a hide back. */
    private const PRIORITY = 5;

    /**
     * Queues a run now, unless one is pending already. The run in progress is not counted.
     *
     * @return void
     */
    public function runSoon(): void {

        if (!function_exists('as_enqueue_async_action') || $this->isPending()) {
            return;
        }

        as_enqueue_async_action(self::HOOK, [], self::GROUP, false, self::PRIORITY);
    }

    /**
     * Whether a run is pending.
     *
     * @return bool True when one is.
     */
    private function isPending(): bool {

        if (!function_exists('as_get_scheduled_actions')) {
            return false;
        }

        $pending = as_get_scheduled_actions([
            'hook'     => self::HOOK,
            'group'    => self::GROUP,
            'status'   => ActionScheduler_Store::STATUS_PENDING,
            'per_page' => 1,
        ], 'ids');

        return is_array($pending) && $pending !== [];
    }
}
