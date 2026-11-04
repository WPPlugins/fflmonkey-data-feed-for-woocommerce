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
use Fflmonkey\Feed\Catalog\CatalogPage;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * One page of the walk, run as one Action Scheduler action: fetch, record, write, save progress, continue or end.
 */
final class PageRun {

    /** Seconds of PHP time each page restarts the clock with. */
    private const PAGE_TIME_LIMIT = 120;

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
     * @readonly
     *
     * @var PageWriter
     */
    private $pageWriter;

    /**
     * @readonly
     *
     * @var WalkCompletion
     */
    private $completion;

    /**
     * @readonly
     *
     * @var PageQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var Connection|null
     */
    private $connection;

    /**
     * Wires what a page needs.
     *
     * @param BackendClient $client The catalog read API.
     * @param SyncStateStore $store The walk's state.
     * @param WalkLedger $ledger What the walk saw.
     * @param PageWriter $pageWriter Writes a page's products.
     * @param WalkCompletion $completion How the walk ends.
     * @param PageQueue $queue The next page's action.
     * @param Connection|null $connection Where a failure is reported, or null to record it locally only.
     */
    public function __construct(
        BackendClient $client,
        SyncStateStore $store,
        WalkLedger $ledger,
        PageWriter $pageWriter,
        WalkCompletion $completion,
        PageQueue $queue,
        ?Connection $connection
    ) {

        $this->client     = $client;
        $this->store      = $store;
        $this->ledger     = $ledger;
        $this->pageWriter = $pageWriter;
        $this->completion = $completion;
        $this->queue      = $queue;
        $this->connection = $connection;
    }

    /**
     * Runs the page at the saved cursor, if the walk is still running and the licence is entitled.
     *
     * @return void
     */
    public function run(): void {

        $state = $this->store->load();

        if (!$state->isRunning()) {
            return;
        }

        if (function_exists('wc_set_time_limit')) {
            wc_set_time_limit(self::PAGE_TIME_LIMIT);
        }

        $licenseState = new LicenseState();

        if ($licenseState->isBlocked()) {
            $this->skipBlocked($state, $licenseState);

            return;
        }

        $requestedCursor = $state->cursor;
        $page            = $this->fetch($state, $licenseState);

        if ($page === null) {
            return;
        }

        // A successful pull of a gated endpoint proves entitlement.
        $licenseState->clear();

        $state = $this->applyPage($state, $page);

        if ($state === null || !$state->isRunning()) {
            return;
        }

        $this->continueChain($state, $page, $requestedCursor);
    }

    /**
     * Records that the walk cannot proceed while the licence is suspended or canceled.
     *
     * @param SyncState $state The walk's state.
     * @param LicenseState $licenseState The licence's last known state.
     *
     * @return void
     */
    private function skipBlocked(SyncState $state, LicenseState $licenseState): void {

        $this->store->save($state->fail(
            'Licence is ' . ($licenseState->current()['state'] ?? 'blocked') . '; sync is paused.',
            WalkClock::now()
        ));
        PluginLog::write('warning', 'Catalog walk skipped: licence is not entitled.');
    }

    /**
     * Fetches the page at the saved cursor, recording a failure as a resumable failed state.
     *
     * @param SyncState $state The walk's state.
     * @param LicenseState $licenseState Where a 403 carrying a licence state is recorded.
     *
     * @return CatalogPage|null The page, or null when the fetch failed.
     */
    private function fetch(SyncState $state, LicenseState $licenseState): ?CatalogPage {

        try {
            return $this->client->fetchCatalogPage($state->cursor, $state->pageSize);
        } catch (BackendException $exception) {
            $this->recordFetchFailure($state, $licenseState, $exception);

            return null;
        }
    }

    /**
     * A 403 carrying a licence state is billing news and is recorded as such; a pause of updates is the merchant's own; anything else is reported as a case.
     *
     * @param SyncState $state The walk's state.
     * @param LicenseState $licenseState Where a licence state is recorded.
     * @param BackendException $exception What the fetch raised.
     *
     * @return void
     */
    private function recordFetchFailure(SyncState $state, LicenseState $licenseState, BackendException $exception): void {

        if ($exception->licenseState() !== null) {
            $licenseState->record($exception->licenseState(), $exception->getMessage(), 'pull_403');
        } elseif ($this->connection !== null && !$exception->isSyncPaused()) {
            $this->connection->reportFailure(
                'sync_failed',
                'Catalog walk failed: ' . $exception->getMessage(),
                ['step' => 'catalog_walk', 'endpoint' => '/license/{id}/catalog']
            );
        }

        $isTransient = !$exception->isPermanent() && $exception->licenseState() === null && !$exception->isSyncPaused();
        $reference   = ErrorReference::shownFor($exception->status(), PluginLog::write('error', 'Catalog walk failed: ' . $exception->getMessage(), $exception->reference()));
        $this->store->save($state->fail(ErrorReference::appendTo($exception->getMessage(), $reference), WalkClock::now(), $isTransient));
    }

    /**
     * Records what the page carries, writes it, and saves the progress over a freshly read state.
     *
     * @param SyncState $state The state the page was fetched under.
     * @param CatalogPage $page The page.
     *
     * @return SyncState|null The saved state, or null when the walk was reset while the page ran.
     */
    private function applyPage(SyncState $state, CatalogPage $page): ?SyncState {

        $snapshot = $state->snapshotCursor ?? $page->snapshotCursor;

        if ($state->runId !== null) {
            $this->ledger->record($state->runId, $this->pageWriter->canonicalIdsIn($page->products), WalkClock::now());
        }

        $written = $this->pageWriter->write($page->products, $snapshot);

        // Re-read: Pause or Reset may have been pressed while the page ran.
        $current = $this->store->load();

        if (!$current->hasStarted()) {
            return null;
        }

        return $this->store->save($current->withPage(
            $page->nextCursor ?? $state->cursor,
            $written,
            $page->total,
            $page->snapshotCursor,
            WalkClock::now()
        ));
    }

    /**
     * Queues the next page, or ends the walk: truncated when the chain cannot advance or fell short, complete otherwise.
     *
     * @param SyncState $state The walk's state after this page.
     * @param CatalogPage $page The page.
     * @param int $requestedCursor The cursor this page was fetched at.
     *
     * @return void
     */
    private function continueChain(SyncState $state, CatalogPage $page, int $requestedCursor): void {

        if ($page->hasMore && $page->nextCursor !== null) {
            if ($page->nextCursor <= $requestedCursor) {
                $this->completion->failTruncated($state, sprintf(
                    'The catalog returned cursor %d again instead of advancing past it.',
                    $page->nextCursor
                ), WalkClock::now());

                return;
            }

            $this->queue->enqueueNext();

            return;
        }

        if ($page->hasMore) {
            $this->completion->failTruncated(
                $state,
                'The catalog page reported more products but carried no cursor to continue from.',
                WalkClock::now()
            );

            return;
        }

        if ($this->completion->fallsShortOfTotal($state)) {
            $this->completion->failTruncated($state, sprintf(
                'The walk imported %s of a reported %s products and the page chain ended early.',
                number_format($state->imported),
                number_format($state->total)
            ), WalkClock::now());

            return;
        }

        $this->completion->finish($state, WalkClock::now());
    }
}
