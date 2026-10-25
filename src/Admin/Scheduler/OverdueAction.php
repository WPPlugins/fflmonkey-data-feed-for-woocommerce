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

namespace Fflmonkey\Feed\Admin\Scheduler;

use Throwable;
use ActionScheduler;
use ActionScheduler_Store;
use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Sync\SchedulerHealth;

/**
 * The plugin's oldest pending action that Action Scheduler should have run by now.
 */
final class OverdueAction {

    /**
     * Finds the oldest pending action in the plugin's group due more than `SchedulerHealth::MISSED_AFTER` ago.
     *
     * @param int $now The current time.
     *
     * @return array{0: int|null, 1: int|null} The action's id and the time it was due, or nulls when there is none.
     */
    public static function oldest(int $now): array {

        if (!function_exists('as_get_scheduled_actions') || !class_exists(ActionScheduler::class)) {
            return [null, null];
        }

        $actionId = self::oldestOverdueId($now);

        if ($actionId <= 0) {
            return [null, null];
        }

        // The row's date, not the action's: an async action carries a NullSchedule.
        try {
            return [$actionId, ActionScheduler::store()->get_date($actionId)->getTimestamp()];
        } catch (Throwable $exception) {
            return [null, null];
        }
    }

    /**
     * Asks Action Scheduler for the oldest overdue action's id.
     *
     * @param int $now The current time.
     *
     * @return int The id, or 0 when nothing is overdue.
     */
    private static function oldestOverdueId(int $now): int {

        $ids = as_get_scheduled_actions(
            [
                'group'        => Queue::GROUP,
                'status'       => ActionScheduler_Store::STATUS_PENDING,
                'date'         => gmdate('Y-m-d H:i:s', $now - SchedulerHealth::MISSED_AFTER),
                'date_compare' => '<=',
                'orderby'      => 'date',
                'order'        => 'ASC',
                'per_page'     => 1,
            ],
            'ids'
        );

        return is_array($ids) && $ids !== [] ? (int) reset($ids) : 0;
    }
}
