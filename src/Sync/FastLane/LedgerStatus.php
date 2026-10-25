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

namespace Fflmonkey\Feed\Sync\FastLane;

use Fflmonkey\Feed\Catalog\FastLaneResult;
use Fflmonkey\Feed\Events\ProcessedEvents;

/**
 * The one ledger word for an event that fanned out: `applied` when anything was written, `skipped_stale` when only refusals, else `ignored`.
 */
final class LedgerStatus {

    /**
     * The status to record for a result.
     *
     * @param FastLaneResult $result What happened to each product.
     *
     * @return string One of the ProcessedEvents status constants.
     */
    public static function of(FastLaneResult $result): string {

        if ($result->applied !== []) {
            return ProcessedEvents::STATUS_APPLIED;
        }

        if ($result->stale !== []) {
            return ProcessedEvents::STATUS_SKIPPED_STALE;
        }

        return ProcessedEvents::STATUS_IGNORED;
    }
}
