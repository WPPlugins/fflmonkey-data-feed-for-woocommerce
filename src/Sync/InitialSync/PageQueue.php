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

use ActionScheduler_Store;
use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Support\PluginLog;

/**
 * The walk's page actions in Action Scheduler: at most one waiting at a time.
 */
final class PageQueue {

    /**
     * Queues the next page, unless one is already waiting.
     *
     * @return void
     */
    public function enqueueNext(): void {

        if (!function_exists('as_enqueue_async_action')) {
            PluginLog::write('error', 'Action Scheduler is unavailable; the walk cannot continue.');

            return;
        }

        if ($this->hasPendingPage()) {
            return;
        }

        as_enqueue_async_action(InitialSync::HOOK, [], Queue::GROUP);
    }

    /**
     * Whether a page is waiting to run. Pending only, never in-progress: the page asking is the running one.
     *
     * @return bool
     */
    public function hasPendingPage(): bool {

        if (!function_exists('as_get_scheduled_actions')) {
            return false;
        }

        $pending = as_get_scheduled_actions([
            'hook'     => InitialSync::HOOK,
            'group'    => Queue::GROUP,
            'status'   => ActionScheduler_Store::STATUS_PENDING,
            'per_page' => 1,
        ], 'ids');

        return is_array($pending) && $pending !== [];
    }

    /**
     * Cancels every waiting page.
     *
     * @return void
     */
    public function cancelAll(): void {

        if (function_exists('as_unschedule_all_actions')) {
            as_unschedule_all_actions(InitialSync::HOOK, [], Queue::GROUP);
        }
    }
}
