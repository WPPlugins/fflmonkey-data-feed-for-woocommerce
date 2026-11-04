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

namespace Fflmonkey\Feed\Sync;

use ActionScheduler;
use ActionScheduler_AsyncRequest_QueueRunner;

/**
 * Passes a WP-Cron run that leaves this plugin's work due on to Action Scheduler's own background chain.
 */
final class BackgroundChain {

    /**
     * @readonly
     *
     * @var Queue
     */
    private $queue;

    /**
     * Takes the queue.
     *
     * @param Queue $queue The plugin's queue, asked whether work is due.
     */
    public function __construct(Queue $queue) {

        $this->queue = $queue;
    }

    /**
     * Starts the chain after a WP-Cron run, when this plugin has work due. WP-Cron runs the queue at most once a minute, and the chain itself still decides whether it may run.
     *
     * @return void
     */
    public function continueAfterCronRun(): void {

        if (!wp_doing_cron() || !class_exists(ActionScheduler_AsyncRequest_QueueRunner::class) || !$this->queue->hasDueWork()) {
            return;
        }

        (new ActionScheduler_AsyncRequest_QueueRunner(ActionScheduler::store()))->maybe_dispatch();
    }
}
