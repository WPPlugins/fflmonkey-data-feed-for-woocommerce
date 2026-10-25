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

namespace Fflmonkey\Feed\Catalog\Refile;

use ActionScheduler_Store;
use Fflmonkey\Feed\Catalog\CategoryRefile;

/**
 * The re-file's batch actions in Action Scheduler: exactly one waiting, due now or after a backoff.
 */
final class RefileQueue {

    /**
     * Replaces whatever batch is waiting with one due now. A batch already running finds the run id changed.
     *
     * @return void
     */
    public function queueNow(): void {

        if (function_exists('as_unschedule_all_actions')) {
            as_unschedule_all_actions(CategoryRefile::HOOK, [], CategoryRefile::GROUP);
        }

        $this->ensureQueued();
    }

    /**
     * Makes sure exactly one batch is waiting, checked against pending actions only.
     *
     * @param int $delay Seconds until it is due; zero for now.
     *
     * @return void
     */
    public function ensureQueued(int $delay = 0): void {

        if (!function_exists('as_enqueue_async_action') || !function_exists('as_get_scheduled_actions')) {
            return;
        }

        if ($this->hasPendingBatch()) {
            return;
        }

        if ($delay > 0) {
            as_schedule_single_action(time() + $delay, CategoryRefile::HOOK, [], CategoryRefile::GROUP);

            return;
        }

        as_enqueue_async_action(CategoryRefile::HOOK, [], CategoryRefile::GROUP);
    }

    /**
     * Whether a batch is waiting to run.
     *
     * @return bool
     */
    private function hasPendingBatch(): bool {

        $pending = as_get_scheduled_actions([
            'hook'     => CategoryRefile::HOOK,
            'group'    => CategoryRefile::GROUP,
            'status'   => ActionScheduler_Store::STATUS_PENDING,
            'per_page' => 1,
        ], 'ids');

        return is_array($pending) && $pending !== [];
    }
}
