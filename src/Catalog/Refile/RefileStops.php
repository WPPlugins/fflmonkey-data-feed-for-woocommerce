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

namespace Fflmonkey\Feed\Catalog\Refile;

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\CategoryRefile;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * How a pass ends or pauses: done after the last page, stopped until the next heartbeat, or backing off.
 */
final class RefileStops {

    /**
     * @readonly
     *
     * @var RefileState
     */
    private $state;

    /**
     * @readonly
     *
     * @var RefileQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var RefileGuard
     */
    private $guard;

    /**
     * Pairs the state with the queue.
     *
     * @param RefileState $state The re-file's options.
     * @param RefileQueue $queue The batch actions.
     * @param RefileGuard|null $guard Writes the pass under its lock, or a new guard.
     */
    public function __construct(RefileState $state, RefileQueue $queue, ?RefileGuard $guard = null) {

        $this->state = $state;
        $this->queue = $queue;
        $this->guard = $guard ?? new RefileGuard($state, $queue);
    }

    /**
     * A backend failure, unless the pass was restarted meanwhile: a licence state is recorded and stops the pass, a shut door stops it, anything else backs off.
     *
     * @param array<string, mixed> $state The pass as the batch read it.
     * @param BackendException $exception What the backend raised.
     *
     * @return void
     */
    public function failed(array $state, BackendException $exception): void {

        $this->guard->whilePassIsCurrent($state, function (array $current) use ($exception): void {

            $this->failedNow($current, $exception);
        });
    }

    /**
     * Stops the pass until the next heartbeat, unless it was restarted meanwhile.
     *
     * @param array<string, mixed> $state The pass as the batch read it.
     * @param string $reason Why.
     * @param string $reference The backend's reference for its answer, or '' for a new one.
     *
     * @return void
     */
    public function stop(array $state, string $reason, string $reference = ''): void {

        $this->guard->whilePassIsCurrent($state, function (array $current) use ($reason, $reference): void {

            $this->stopNow($current, $reason, $reference);
        });
    }

    /**
     * Finishes the pass after its last page and records the version applied, unless it was restarted meanwhile.
     *
     * @param array<string, mixed> $state The pass as the batch read it.
     *
     * @return void
     */
    public function finish(array $state): void {

        $this->guard->whilePassIsCurrent($state, function (array $current): void {

            $this->finishNow($current);
        });
    }

    /**
     * A backend failure: a licence state is recorded and stops the pass, a shut door stops it, anything else backs off.
     *
     * @param array<string, mixed> $state The pass as it is now.
     * @param BackendException $exception What the backend raised.
     *
     * @return void
     */
    private function failedNow(array $state, BackendException $exception): void {

        if ($exception->licenseState() !== null) {
            (new LicenseState())->record($exception->licenseState(), $exception->getMessage(), 'pull_403');
            $this->stopNow($state, 'The licence is ' . $exception->licenseState() . '.', $exception->reference());

            return;
        }

        if ($exception->isSyncPaused()) {
            $this->stopNow($state, 'Catalog sync is switched off for this store.', $exception->reference());

            return;
        }

        if ($exception->isPermanent()) {
            $this->stopNow($state, $exception->getMessage(), $exception->reference());

            return;
        }

        $this->backOff($state, $exception->getMessage(), $exception->reference());
    }

    /**
     * Stops the pass until the next heartbeat.
     *
     * @param array<string, mixed> $state The pass as it is now.
     * @param string $reason Why.
     * @param string $reference The backend's reference for its answer, or '' for a new one.
     *
     * @return void
     */
    private function stopNow(array $state, string $reason, string $reference): void {

        $state['status']     = 'stopped';
        $state['reason']     = $reason;
        $state['updated_at'] = gmdate('c');
        $this->state->save($state);

        PluginLog::write('warning', 'Category re-file stopped until the next heartbeat: ' . $reason, $reference);
    }

    /**
     * Finishes the pass and records the version applied.
     *
     * @param array<string, mixed> $state The pass as it is now.
     *
     * @return void
     */
    private function finishNow(array $state): void {

        $this->state->recordApplied((string) $state['license_id'], (string) $state['version']);

        $state['status']      = 'done';
        $state['reason']      = null;
        $state['finished_at'] = gmdate('c');
        $state['updated_at']  = gmdate('c');
        $this->state->save($state);

        PluginLog::write('info', sprintf(
            'Category re-file complete for version %s: %d product(s) looked at, %d moved.',
            (string) $state['version'],
            (int) ($state['seen'] ?? 0),
            (int) ($state['refiled'] ?? 0)
        ));
    }

    /**
     * Counts a transient failure and schedules the retry: one minute, doubling, at most an hour.
     *
     * @param array<string, mixed> $state The pass as it is now.
     * @param string $reason The failure's message.
     * @param string $reference The backend's reference for its answer, or ''.
     *
     * @return void
     */
    private function backOff(array $state, string $reason, string $reference): void {

        $state['attempts']   = (int) ($state['attempts'] ?? 0) + 1;
        $state['reason']     = $reason;
        $state['updated_at'] = gmdate('c');
        $this->state->save($state);

        $delay = CategoryRefile::backoffSeconds((int) $state['attempts']);
        PluginLog::write('info', sprintf('Category re-file will retry in %d seconds: %s', $delay, $reason), $reference);

        $this->queue->ensureQueued($delay);
    }
}
