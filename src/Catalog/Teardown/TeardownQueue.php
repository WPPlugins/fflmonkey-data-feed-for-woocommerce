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

namespace Fflmonkey\Feed\Catalog\Teardown;

use Fflmonkey\Feed\Catalog\CancellationTeardown;

/**
 * The teardown's batch actions in Action Scheduler: one at a time, each queued by the one before it.
 */
final class TeardownQueue {

    /**
     * Whether Action Scheduler is loaded.
     *
     * @return bool True when a batch can be queued.
     */
    public function isAvailable(): bool {

        return function_exists('as_enqueue_async_action');
    }

    /**
     * Whether a batch is waiting or running.
     *
     * @return bool True when one is.
     */
    public function hasBatchQueued(): bool {

        return (bool) as_has_scheduled_action(CancellationTeardown::HOOK, [], CancellationTeardown::GROUP);
    }

    /**
     * Queues the next batch to run as soon as a worker is free.
     *
     * @return void
     */
    public function queueBatch(): void {

        as_enqueue_async_action(CancellationTeardown::HOOK, [], CancellationTeardown::GROUP);
    }

    /**
     * Queues the next batch to run at a time.
     *
     * @param int $timestamp When, as a Unix timestamp.
     *
     * @return void
     */
    public function queueBatchAt(int $timestamp): void {

        as_schedule_single_action($timestamp, CancellationTeardown::HOOK, [], CancellationTeardown::GROUP);
    }
}
