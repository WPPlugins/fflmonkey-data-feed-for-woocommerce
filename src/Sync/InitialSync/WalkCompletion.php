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

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Connect\Connection;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Sync\Catchup\ReplayEvents;

/**
 * How a walk ends: complete with a replay of what changed meanwhile, or failed early with a case filed.
 */
final class WalkCompletion {

    /** How far the ledger may fall short of the backend's total before the walk counts as truncated. */
    private const TOTAL_TOLERANCE = 0.02;

    /**
     * @readonly
     *
     * @var SyncStateStore
     */
    private $store;

    /**
     * @readonly
     *
     * @var WalkLedger
     */
    private $ledger;

    /**
     * @readonly
     *
     * @var ReplayEvents
     */
    private $replay;

    /**
     * @readonly
     *
     * @var Connection|null
     */
    private $connection;

    /**
     * Wires what finishing a walk needs.
     *
     * @param SyncStateStore $store The walk's state.
     * @param WalkLedger $ledger What the walk saw.
     * @param ReplayEvents $replay The catch-up after a complete walk.
     * @param Connection|null $connection Where a failure is reported, or null to record it locally only.
     */
    public function __construct(SyncStateStore $store, WalkLedger $ledger, ReplayEvents $replay, ?Connection $connection) {

        $this->store      = $store;
        $this->ledger     = $ledger;
        $this->replay     = $replay;
        $this->connection = $connection;
    }

    /**
     * Whether the walk saw materially less than the backend said it held. Measured from the ledger, not from `imported`.
     *
     * @param SyncState $state The walk's state.
     *
     * @return bool
     */
    public function fallsShortOfTotal(SyncState $state): bool {

        if ($state->total <= 0 || $state->runId === null) {
            return false;
        }

        return $this->ledger->countFor($state->runId)
            < (int) floor($state->total * (1 - self::TOTAL_TOLERANCE));
    }

    /**
     * Records a walk that stopped early as failed, which is resumable, and files a case.
     *
     * @param SyncState $state The walk's state.
     * @param string $why What stopped it.
     * @param string $now The time, as Y-m-d H:i:s UTC.
     *
     * @return void
     */
    public function failTruncated(SyncState $state, string $why, string $now): void {

        $reference = PluginLog::write('error', 'Catalog walk stopped early: ' . $why);

        $this->store->save($state->fail(ErrorReference::appendTo($why, $reference), $now));

        if ($this->connection === null) {
            return;
        }

        $this->connection->reportFailure(
            'sync_failed',
            'Catalog walk stopped early: ' . $why,
            [
                'step'     => 'catalog_walk',
                'imported' => $state->imported,
                'total'    => $state->total,
                'pages'    => $state->pagesDone,
                'cursor'   => $state->cursor,
            ]
        );
    }

    /**
     * Closes the walk, then replays everything that changed while it ran.
     *
     * @param SyncState $state The walk's state.
     * @param string $now The time, as Y-m-d H:i:s UTC.
     *
     * @return void
     */
    public function finish(SyncState $state, string $now): void {

        $this->store->save($state->complete($now));

        PluginLog::write('info', sprintf(
            'Catalog walk complete: %d products over %d pages.',
            $state->imported,
            $state->pagesDone
        ));

        if ($state->snapshotCursor !== null) {
            $this->replay->since($state->snapshotCursor);
        }
    }
}
