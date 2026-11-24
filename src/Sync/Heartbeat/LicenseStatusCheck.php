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

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Sync\LicenseEventMark;

/**
 * Takes the reply's word for an active licence (clears a recorded licence state and skips the licence events it is newer than),
 * a suspended one (records it) and a canceled one (records it, which begins the cancellation teardown).
 */
final class LicenseStatusCheck {

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $state;

    /**
     * @readonly
     *
     * @var LicenseEventMark
     */
    private $mark;

    /**
     * Takes the recorded state and the licence event mark, or the stored ones.
     *
     * @param LicenseState|null $state The store's recorded licence state.
     * @param LicenseEventMark|null $mark The newest licence state applied.
     */
    public function __construct(?LicenseState $state = null, ?LicenseEventMark $mark = null) {

        $this->state = $state ?? new LicenseState();
        $this->mark  = $mark ?? new LicenseEventMark();
    }

    /**
     * Acts on the reply's licence status. A status other than active, suspended or canceled changes nothing.
     *
     * @param HeartbeatReply $reply The backend's answer.
     *
     * @return bool True when a recorded licence state was cleared.
     */
    public function run(HeartbeatReply $reply): bool {

        if ($reply->licenseStatus() === LicenseState::STATE_CANCELED) {
            $this->recordCanceled();

            return false;
        }

        if ($reply->licenseStatus() === LicenseState::STATE_SUSPENDED) {
            $this->recordSuspended();

            return false;
        }

        if ($reply->licenseStatus() !== LicenseState::STATE_ACTIVE) {
            return false;
        }

        $this->mark->advance($reply->latestCursor());

        if (!$this->state->isBlocked()) {
            return false;
        }

        $this->state->clear();

        PluginLog::write('info', 'FFL Monkey reports the licence active: the recorded licence state was cleared.');

        return true;
    }

    /**
     * Records a suspended licence once, which the store may not have learned from a pull.
     *
     * @return void
     */
    private function recordSuspended(): void {

        if ($this->state->isStopped()) {
            return;
        }

        $this->state->record(LicenseState::STATE_SUSPENDED, 'license_suspended', 'heartbeat');

        PluginLog::write('info', 'FFL Monkey reports the licence suspended: updates stop, and FFL Monkey\'s products and photographs are hidden until it is active again.');
    }

    /**
     * Records a canceled licence once, from the call a suspended store still makes.
     *
     * @return void
     */
    private function recordCanceled(): void {

        if ($this->state->isCanceled()) {
            return;
        }

        $this->state->record(LicenseState::STATE_CANCELED, 'license_canceled', 'heartbeat');

        PluginLog::write('info', 'FFL Monkey reports the licence canceled: FFL Monkey\'s products are hidden, then the cancellation teardown begins.');
    }
}
