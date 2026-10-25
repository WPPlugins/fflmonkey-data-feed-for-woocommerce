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
 * A completed walk every guard let through: what to subtract from, and the numbers the decision rests on.
 */
final class EligibleWalk {

    /**
     * @readonly
     *
     * @var string
     */
    public $runId;

    /**
     * @readonly
     *
     * @var string
     */
    public $snapshotCursor;

    /**
     * @readonly
     *
     * @var int
     */
    public $seen;

    /**
     * @readonly
     *
     * @var int
     */
    public $expectedTotal;

    /**
     * Carries the walk the guards accepted.
     *
     * @param string $runId The walk's run id, the key into the ledger.
     * @param string $snapshotCursor The first page's snapshot cursor; products spoken for after it are not candidates.
     * @param int $seen How many products the ledger holds for the run.
     * @param int $expectedTotal The visible total the backend reports now.
     */
    public function __construct(string $runId, string $snapshotCursor, int $seen, int $expectedTotal) {

        $this->runId          = $runId;
        $this->snapshotCursor = $snapshotCursor;
        $this->seen           = $seen;
        $this->expectedTotal  = $expectedTotal;
    }
}
