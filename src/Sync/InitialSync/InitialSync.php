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
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Sync\Catchup\ReplayEvents;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;

/**
 * The catalog walk that seeds the store: one Action Scheduler action per page, with its controls.
 */
final class InitialSync {

    public const HOOK = 'fflmonkey_feed_sync_page';

    /** How long a running walk may finish no page before the heartbeat restarts it. */
    public const STALLED_AFTER = 900;

    /**
     * @readonly
     *
     * @var SyncStateStore
     */
    private $store;

    /**
     * @readonly
     *
     * @var PageQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var PageRun
     */
    private $pageRun;

    /**
     * @readonly
     *
     * @var WalkCompletion
     */
    private $completion;

    /**
     * Wires the walk.
     *
     * @param BackendClient $client The catalog read API.
     * @param ProductMapper $mapper Payload to product description.
     * @param ProductWriter $writer Product description to WooCommerce.
     * @param SyncStateStore $store The walk's state.
     * @param ReplayEvents $replay The catch-up after a complete walk.
     * @param WalkLedger|null $ledger What the walk saw, or the default ledger.
     * @param Connection|null $connection Where a failure is reported, or null to record it locally only.
     */
    public function __construct(
        BackendClient $client,
        ProductMapper $mapper,
        ProductWriter $writer,
        SyncStateStore $store,
        ReplayEvents $replay,
        ?WalkLedger $ledger = null,
        ?Connection $connection = null
    ) {

        $ledger = $ledger ?? new WalkLedger();

        $this->store      = $store;
        $this->queue      = new PageQueue();
        $this->completion = new WalkCompletion($store, $ledger, $replay, $connection);
        $this->pageRun    = new PageRun(
            $client,
            $store,
            $ledger,
            new PageWriter($mapper, $writer),
            $this->completion,
            $this->queue,
            $connection
        );
    }

    /**
     * Starts a fresh walk and queues its first page.
     *
     * @return SyncState The walk's state.
     */
    public function start(): SyncState {

        (new CatalogueRemoval())->clear();

        $state = $this->store->save($this->store->load()->start(WalkClock::now(), WalkClock::mintRunId()));
        $this->queue->enqueueNext();

        return $state;
    }

    /**
     * Pauses the walk: the page in flight finishes and queues no successor.
     *
     * @return SyncState The walk's state.
     */
    public function pause(): SyncState {

        return $this->store->save($this->store->load()->pause());
    }

    /**
     * Resumes the walk from its saved cursor, unless it is complete.
     *
     * @return SyncState The walk's state.
     */
    public function resume(): SyncState {

        $state = $this->store->load();

        if ($state->isComplete()) {
            return $state;
        }

        $state = $this->store->save($state->resume());
        $this->queue->enqueueNext();

        return $state;
    }

    /**
     * Restarts a running walk that has finished no page for too long and has no page waiting, with smaller pages; one that has had its restarts fails, with a case filed.
     *
     * @param int $nowUnix The time, as a Unix timestamp.
     *
     * @return bool Whether a page was queued.
     */
    public function restartIfStalled(int $nowUnix): bool {

        $state = $this->store->load();

        if (!$state->looksStalled($nowUnix, self::STALLED_AFTER) || $this->queue->hasPendingPage()) {
            return false;
        }

        if (!$state->canRestartAfterStall()) {
            $this->completion->failTruncated($state, sprintf(
                'No page finished after %d restarts from cursor %d, the last with %d products a page. The website may be ending long requests.',
                $state->restartsSincePage,
                $state->cursor,
                $state->pageSize
            ), WalkClock::now());

            return false;
        }

        $restarted = $this->store->save($state->restartedAfterStall());
        $this->queue->enqueueNext();
        PluginLog::write('warning', sprintf(
            'Catalog walk had finished no page since %s; restarted it from cursor %d with %d products a page.',
            $state->lastPageAt ?? $state->startedAt ?? 'its start',
            $state->cursor,
            $restarted->pageSize
        ));

        return true;
    }

    /**
     * Throws the walk's state away and cancels its waiting pages. Imported products are left alone.
     *
     * @return SyncState The idle state.
     */
    public function reset(): SyncState {

        $this->queue->cancelAll();

        return $this->store->save(SyncState::idle());
    }

    /**
     * The walk's state.
     *
     * @return SyncState
     */
    public function state(): SyncState {

        return $this->store->load();
    }

    /**
     * Runs one page. The Action Scheduler entry point.
     *
     * @return void
     */
    public function runPage(): void {

        $this->pageRun->run();
    }
}
