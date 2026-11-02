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

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Sync\InitialSync\SyncState;
use Fflmonkey\Feed\Catalog\CancellationTeardown;
use Fflmonkey\Feed\Sync\InitialSync\InitialSync;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;

/**
 * Puts the catalog back when a suspended or canceled licence is active again: a fresh walk after a cancellation, a resumed one after a suspension.
 */
final class LicenseReactivation {

    /**
     * @readonly
     *
     * @var InitialSync
     */
    private $sync;

    /**
     * Wires the walk the reactivation drives.
     *
     * @param InitialSync $sync The catalog walk.
     */
    public function __construct(InitialSync $sync) {

        $this->sync = $sync;
    }

    /**
     * Listener for the licence state change: decides what the store needs from the state it left.
     *
     * @param string|null $previous The state the licence left, or null when it was never blocked.
     *
     * @return void
     */
    public function __invoke(?string $previous): void {

        if ($previous === null) {
            return;
        }

        $this->unscheduleTeardownUnlessRequested();

        $state = $this->sync->state();

        if ($previous === LicenseState::STATE_CANCELED) {
            $this->restartAfterCancellation($state);

            return;
        }

        $this->resumeAfterSuspension($state);
    }

    /**
     * Drops the queued teardown batches and their progress, unless the merchant asked for the teardown.
     *
     * @return void
     */
    private function unscheduleTeardownUnlessRequested(): void {

        if ((bool) get_option(CancellationTeardown::OPTION_REQUESTED, false)) {
            return;
        }

        if (function_exists('as_unschedule_all_actions')) {
            as_unschedule_all_actions(CancellationTeardown::HOOK, [], CancellationTeardown::GROUP);
        }

        delete_option(CancellationTeardown::OPTION_PROGRESS);
    }

    /**
     * A fresh walk republishes the drafted catalog; a store that never walked has nothing to put back.
     *
     * @param SyncState $state The walk's state.
     *
     * @return void
     */
    private function restartAfterCancellation(SyncState $state): void {

        if (!$state->hasStarted()) {
            return;
        }

        $this->sync->reset();
        $this->sync->start();

        PluginLog::write('info', 'Licence reactivated after a cancellation: restarting the catalog walk to republish the drafted catalogue.');
    }

    /**
     * Resumes the walk a suspension failed; any other walk state is left alone.
     *
     * @param SyncState $state The walk's state.
     *
     * @return void
     */
    private function resumeAfterSuspension(SyncState $state): void {

        if ($state->status !== SyncState::FAILED || (new CatalogueRemoval())->isMarked()) {
            return;
        }

        $this->sync->resume();

        PluginLog::write('info', 'Licence reactivated: resuming the catalog walk the suspension stopped.');
    }
}
