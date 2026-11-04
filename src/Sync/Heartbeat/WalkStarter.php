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

use Fflmonkey\Feed\Sync\InitialSync\SyncState;
use Fflmonkey\Feed\Sync\InitialSync\InitialSync;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;

/**
 * The walks a check-in starts: a dead one again, one a pause of updates stopped, and the first one once the catalog holds something.
 */
final class WalkStarter {

    /**
     * @readonly
     *
     * @var InitialSync|null
     */
    private $initialSync;

    /**
     * Takes the walk, or null to leave walks alone.
     *
     * @param InitialSync|null $initialSync The walk.
     */
    public function __construct(?InitialSync $initialSync) {

        $this->initialSync = $initialSync;
    }

    /**
     * Restarts a walk that died mid-page. Local work: it needs nothing from the backend.
     *
     * @param int $nowUnix The time to measure the stall from.
     *
     * @return bool Whether a walk was restarted.
     */
    public function restartIfStalled(int $nowUnix): bool {

        if ($this->initialSync === null) {
            return false;
        }

        return $this->initialSync->restartIfStalled($nowUnix);
    }

    /**
     * Resumes a walk the pause of updates stopped, once the backend says updates run again.
     *
     * @param SyncState $state The walk's state.
     * @param bool|null $isSyncPaused Whether updates are paused; null when the backend did not say.
     *
     * @return bool Whether a walk was resumed.
     */
    public function resumeIfPauseEnded(SyncState $state, ?bool $isSyncPaused): bool {

        if ($this->initialSync === null || $isSyncPaused !== false || !$state->wasStoppedByPause() || (new CatalogueRemoval())->isMarked()) {
            return false;
        }

        $this->initialSync->resume();

        return true;
    }

    /**
     * Tries a walk again that stopped on a failure that may well not repeat, as the backend has just answered this store.
     *
     * @param SyncState $state The walk's state.
     * @param bool|null $isSyncPaused Whether updates are paused; null when the backend did not say.
     *
     * @return bool Whether a walk was resumed.
     */
    public function retryIfFailedTransiently(SyncState $state, ?bool $isSyncPaused): bool {

        if ($this->initialSync === null || $isSyncPaused === true || !$state->canRetryByItself() || (new CatalogueRemoval())->isMarked()) {
            return false;
        }

        $this->initialSync->resume();

        return true;
    }

    /**
     * Starts the first walk when none ever ran, the catalog holds something and the merchant has not removed it. Never resumes one: that is the merchant's call.
     *
     * @param SyncState $state The walk's state.
     * @param int $catalogTotal How many products the licence's catalog holds; zero until a distributor is selected.
     *
     * @return bool Whether a walk was started.
     */
    public function startFirstIfDue(SyncState $state, int $catalogTotal): bool {

        if ($this->initialSync === null || $state->hasStarted() || $catalogTotal <= 0 || (new CatalogueRemoval())->isMarked()) {
            return false;
        }

        $this->initialSync->start();

        return true;
    }
}
