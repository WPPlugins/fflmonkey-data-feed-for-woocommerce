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

// Refusal messages here go to the reconcile command's output, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Sync\InitialSync\SyncState;
use Fflmonkey\Feed\Sync\InitialSync\WalkLedger;
use Fflmonkey\Feed\Sync\InitialSync\SyncStateStore;
use Fflmonkey\Feed\Sync\InitialSync\ReconciliationResult;

/**
 * The guards in front of the set difference: the walk completed, kept a ledger, saw something, and the backend agrees.
 */
final class WalkGuards {

    /** How far the seen count may fall short of the backend's total. Not a setting: when this refuses, re-walk. */
    private const TOLERANCE = 0.02;

    /**
     * @readonly
     *
     * @var BackendClient
     */
    private $client;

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
     * Wires what the guards read.
     *
     * @param BackendClient $client Answers the catalog's current size.
     * @param SyncStateStore $store The walk's state.
     * @param WalkLedger $ledger What the walk saw.
     */
    public function __construct(BackendClient $client, SyncStateStore $store, WalkLedger $ledger) {

        $this->client = $client;
        $this->store  = $store;
        $this->ledger = $ledger;
    }

    /**
     * The last walk, once every guard has let it through.
     *
     * @return EligibleWalk
     *
     * @throws ReconciliationRefused When a guard refuses, carrying the result to record.
     */
    public function eligibleWalk(): EligibleWalk {

        $state = $this->store->load();

        $this->requireComplete($state);
        $this->requireLedger($state);

        $seen = $this->ledger->countFor($state->runId);

        $this->requireSeenSomething($state, $seen);

        $expectedTotal = $this->expectedTotal($state, $seen);

        $this->requireAgreement($state, $seen, $expectedTotal);

        return new EligibleWalk($state->runId, $state->snapshotCursor, $seen, $expectedTotal);
    }

    /**
     * The walk completed; a walk that stopped partway saw only the part it reached.
     *
     * @param SyncState $state The walk's state.
     *
     * @return void
     *
     * @throws ReconciliationRefused When the walk is in any other state.
     */
    private function requireComplete(SyncState $state): void {

        if ($state->isComplete()) {
            return;
        }

        throw new ReconciliationRefused(ReconciliationResult::refused(sprintf(
            'the last catalog walk is "%s", not "complete". A walk that stopped '
            . 'partway saw only the part it reached, so everything beyond it would '
            . 'look like a departure. Finish or re-run the walk first.',
            $state->status
        ), $state->runId));
    }

    /**
     * The walk has a run id and a snapshot cursor, so there is a record of what it saw and when.
     *
     * @param SyncState $state The walk's state.
     *
     * @return void
     *
     * @throws ReconciliationRefused When either is missing.
     */
    private function requireLedger(SyncState $state): void {

        if ($state->runId === null) {
            throw new ReconciliationRefused(ReconciliationResult::refused(
                'the completed walk has no run id, so there is no record of what it saw. '
                . 'It predates the walk ledger: run a fresh walk before reconciling.'
            ));
        }

        if ($state->snapshotCursor === null) {
            throw new ReconciliationRefused(ReconciliationResult::refused(
                'the completed walk recorded no snapshot cursor, so there is no way to '
                . 'tell a departed product from one a live event has already spoken for.',
                $state->runId
            ));
        }
    }

    /**
     * The walk saw at least one product; an empty catalog is never acted on.
     *
     * @param SyncState $state The walk's state.
     * @param int $seen How many products the ledger holds for the run.
     *
     * @return void
     *
     * @throws ReconciliationRefused When the ledger is empty.
     */
    private function requireSeenSomething(SyncState $state, int $seen): void {

        if ($seen !== 0) {
            return;
        }

        throw new ReconciliationRefused(ReconciliationResult::refused(
            'the completed walk recorded no products at all. Either it ran before the '
            . 'ledger existed, or it walked an empty catalog, and drafting a whole '
            . 'storefront on the strength of an empty response is not a repair.',
            $state->runId,
            0
        ));
    }

    /**
     * The visible total the backend reports now, from a one-product catalog read with no side effects.
     *
     * @param SyncState $state The walk's state.
     * @param int $seen How many products the ledger holds for the run.
     *
     * @return int The total, above zero.
     *
     * @throws ReconciliationRefused When the backend cannot be reached or reports an empty catalog.
     */
    private function expectedTotal(SyncState $state, int $seen): int {

        try {
            $expectedTotal = $this->client->fetchCatalogPage(0, 1)->total;
        } catch (BackendException $exception) {
            PluginLog::write('warning', 'Reconciliation could not confirm the catalog size: ' . $exception->getMessage(), $exception->reference());

            throw new ReconciliationRefused(ReconciliationResult::refused(
                'the backend could not be reached to confirm the catalog size: ' . $exception->getMessage()
                . '. Drafting products on remembered numbers is exactly what this check exists to stop.',
                $state->runId,
                $seen
            ));
        }

        if ($expectedTotal > 0) {
            return $expectedTotal;
        }

        throw new ReconciliationRefused(ReconciliationResult::refused(
            'the backend reports an empty visible catalog. That may be correct (every '
            . 'distributor disabled, say), but it is not something to act on automatically.',
            $state->runId,
            $seen
        ));
    }

    /**
     * What the walk saw is within tolerance of what the backend holds now; `total` is approximate by contract.
     *
     * @param SyncState $state The walk's state.
     * @param int $seen How many products the ledger holds for the run.
     * @param int $expectedTotal The visible total the backend reports now.
     *
     * @return void
     *
     * @throws ReconciliationRefused When the walk saw too few.
     */
    private function requireAgreement(SyncState $state, int $seen, int $expectedTotal): void {

        $floor = (int) floor($expectedTotal * (1 - self::TOLERANCE));

        if ($seen >= $floor) {
            return;
        }

        throw new ReconciliationRefused(ReconciliationResult::refused(sprintf(
            'the walk saw %s products but the backend reports ~%s, which is %.1f%% short '
            . '(tolerance is %.0f%%). A completed walk that saw a fraction of the catalog '
            . 'is a broken walk, not a catalog that shrank. Re-walk before reconciling.',
            number_format($seen),
            number_format($expectedTotal),
            (1 - $seen / $expectedTotal) * 100,
            self::TOLERANCE * 100
        ), $state->runId, $seen, $expectedTotal));
    }
}
