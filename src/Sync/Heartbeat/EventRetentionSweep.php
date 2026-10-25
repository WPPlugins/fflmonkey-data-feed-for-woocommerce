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

use Throwable;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Events\EventPayloads;
use Fflmonkey\Feed\Events\ProcessedEvents;

/**
 * Sweeps both event tables to their retention windows on every check-in.
 */
final class EventRetentionSweep {

    /**
     * Prunes the ledger and the retained bodies. A failure is logged, never thrown: the check-in goes on.
     *
     * @return void
     */
    public function run(): void {

        try {
            (new ProcessedEvents())->prune();
            (new EventPayloads())->prune();
        } catch (Throwable $exception) {
            PluginLog::write('warning', 'Event retention sweep failed: ' . $exception->getMessage());
        }
    }
}
