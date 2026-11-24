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

namespace Fflmonkey\Feed\Catalog;

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\Teardown\TeardownPage;
use Fflmonkey\Feed\Catalog\Teardown\TeardownBatch;
use Fflmonkey\Feed\Catalog\Teardown\TeardownQueue;
use Fflmonkey\Feed\Catalog\Teardown\ProductDrafter;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;
use Fflmonkey\Feed\Catalog\Teardown\TeardownProgress;
use Fflmonkey\Feed\Catalog\Visibility\VisibilityRunner;
use Fflmonkey\Feed\Catalog\Teardown\TeardownAuthorisation;

/**
 * Takes the catalog off the storefront when the licence is canceled or the merchant asks: every plugin-owned product
 * is drafted and its CDN attachment rows removed, in Action Scheduler batches, after the catalog visibility has hidden
 * them. Nothing is trashed; a re-sync puts it back.
 */
final class CancellationTeardown {

    public const HOOK = 'fflmonkey_feed_cancellation_teardown';

    public const GROUP = 'fflmonkey-feed';

    /** Products per batch: each draft fires WooCommerce's save hooks. */
    public const BATCH_SIZE = 50;

    public const OPTION_PROGRESS  = TeardownProgress::OPTION;
    public const OPTION_REQUESTED = TeardownAuthorisation::OPTION_REQUESTED;

    /** Seconds a canceled licence's batch waits while the hide is still to finish. */
    private const HIDE_WAIT_SECONDS = 60;

    /**
     * @readonly
     *
     * @var TeardownAuthorisation
     */
    private $authorisation;

    /**
     * @readonly
     *
     * @var TeardownProgress
     */
    private $progress;

    /**
     * @readonly
     *
     * @var TeardownQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var TeardownBatch
     */
    private $batch;

    /**
     * @readonly
     *
     * @var VisibilityRunner
     */
    private $visibility;

    /**
     * Wires the teardown.
     *
     * @param LicenseState|null $state The store's last-known licence entitlement, or the stored one.
     * @param RemoteImageAttachments|null $attachments The plugin's file-less attachments, or the default.
     */
    public function __construct(?LicenseState $state = null, ?RemoteImageAttachments $attachments = null) {

        $state = $state ?? new LicenseState();

        $this->visibility    = new VisibilityRunner($state);
        $this->authorisation = new TeardownAuthorisation($state);
        $this->progress      = new TeardownProgress();
        $this->queue         = new TeardownQueue();
        $this->batch         = new TeardownBatch(
            new TeardownPage(),
            new ProductDrafter($attachments ?? new RemoteImageAttachments()),
            $this->authorisation,
            $this->progress,
            $this->queue,
            self::BATCH_SIZE
        );
    }

    /**
     * Begins or resumes the teardown when the licence is canceled and no batch is queued. Called on the licence state transition.
     *
     * @return void
     */
    public function beginIfCanceled(): void {

        if (!$this->authorisation->isLicenceCanceled()) {
            return;
        }

        // Without Action Scheduler the next admin request tries again.
        if (!$this->queue->isAvailable() || $this->queue->hasBatchQueued()) {
            return;
        }

        $this->progress->start(false);
        $this->queue->queueBatch();

        PluginLog::write('info', 'Cancellation teardown scheduled.');
    }

    /**
     * Begins a teardown the merchant asked for, whatever the licence state.
     *
     * @return bool False when Action Scheduler is unavailable or a teardown is already queued.
     */
    public function beginOnRequest(): bool {

        if (!$this->queue->isAvailable() || $this->queue->hasBatchQueued()) {
            return false;
        }

        // Recorded before the batch is queued: Action Scheduler may run it on the very next request.
        $this->authorisation->recordRequest();
        (new CatalogueRemoval())->mark();
        $this->progress->start(true);
        $this->queue->queueBatch();

        PluginLog::write('info', 'Catalogue teardown scheduled at the merchant\'s request.');

        return true;
    }

    /**
     * Runs one bounded batch. The Action Scheduler entry point.
     *
     * @return void
     */
    public function runBatch(): void {

        // A licence paid for again mid-run stops the next batch; the re-sync reactivation starts puts the drafts back.
        if (!$this->authorisation->allowsBatch()) {
            PluginLog::write('info', 'Teardown batch skipped: licence is no longer canceled.');

            return;
        }

        if (!$this->authorisation->isRequested() && $this->visibility->isHiding()) {
            $this->visibility->nudge();
            $this->queue->queueBatchAt(time() + self::HIDE_WAIT_SECONDS);

            return;
        }

        $this->batch->run();
    }
}
