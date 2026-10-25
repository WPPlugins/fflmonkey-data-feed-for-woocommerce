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

namespace Fflmonkey\Feed\Sync\InitialSync\Reconcile;

/**
 * The circuit breaker on the id reconcile: a departure share too large to be drift is refused, not applied.
 */
final class DepartureCap {

    /** The share of the catalog past which the answer is distrusted. */
    private const MAX_DEPART_SHARE = 0.20;

    /** Below this many departures the share does not apply, so a small store is not vetoed. */
    private const DEPART_FLOOR = 10;

    /**
     * Whether the departures are too many to act on.
     *
     * @param int $departed How many products would draft.
     * @param int $checked How many were asked about.
     *
     * @return bool
     */
    public static function exceeded(int $departed, int $checked): bool {

        return $departed > max(self::DEPART_FLOOR, self::MAX_DEPART_SHARE * $checked);
    }

    /**
     * The reason given when the cap refuses.
     *
     * @param int $departed How many products would draft.
     * @param int $checked How many were asked about.
     *
     * @return string
     */
    public static function refusal(int $departed, int $checked): string {

        return sprintf(
            '%d of %d products would draft (>%d%%). That is a backend answer to distrust, not a drift to apply.',
            $departed,
            $checked,
            (int) (self::MAX_DEPART_SHARE * 100)
        );
    }
}
