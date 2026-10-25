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

namespace Fflmonkey\Feed\Catalog\Attributes;

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\CategoryRefile;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * Ends an attribute re-file pass: finished, stopped until the next heartbeat, or backed off after a failure.
 */
final class AttributeRefileStops {

    /**
     * @readonly
     *
     * @var AttributeRefileState
     */
    private $state;

    /**
     * @readonly
     *
     * @var AttributeRefileQueue
     */
    private $queue;

    /**
     * Wires the stops.
     *
     * @param AttributeRefileState $state The re-file's options.
     * @param AttributeRefileQueue $queue The batch queue.
     */
    public function __construct(AttributeRefileState $state, AttributeRefileQueue $queue) {

        $this->state = $state;
        $this->queue = $queue;
    }

    /**
     * Stops or backs off after the backend refused or failed.
     *
     * @param array<string, mixed> $state The pass.
     * @param BackendException $exception What went wrong.
     *
     * @return void
     */
    public function failed(array $state, BackendException $exception): void {

        if ($exception->licenseState() !== null) {
            (new LicenseState())->record($exception->licenseState(), $exception->getMessage(), 'pull_403');
            $this->stop($state, 'The licence is ' . $exception->licenseState() . '.', $exception->reference());

            return;
        }

        if ($exception->isSyncPaused()) {
            $this->stop($state, 'Catalog sync is switched off for this store.', $exception->reference());

            return;
        }

        if ($exception->isPermanent()) {
            $this->stop($state, $exception->getMessage(), $exception->reference());

            return;
        }

        $this->backOff($state, $exception->getMessage(), $exception->reference());
    }

    /**
     * Stops the pass until the next heartbeat asks again.
     *
     * @param array<string, mixed> $state The pass.
     * @param string $reason Why.
     * @param string $reference The backend's reference, or ''.
     *
     * @return void
     */
    public function stop(array $state, string $reason, string $reference = ''): void {

        $state['status']     = 'stopped';
        $state['reason']     = $reason;
        $state['updated_at'] = gmdate('c');

        $this->state->save($state);

        PluginLog::write('warning', 'Attribute re-file stopped until the next heartbeat: ' . $reason, $reference);
    }

    /**
     * Records the version as applied and closes the pass.
     *
     * @param array<string, mixed> $state The pass.
     *
     * @return void
     */
    public function finish(array $state): void {

        $this->state->recordApplied((string) $state['license_id'], (string) $state['version']);

        $state['status']      = 'done';
        $state['reason']      = null;
        $state['finished_at'] = gmdate('c');
        $state['updated_at']  = gmdate('c');

        $this->state->save($state);

        PluginLog::write('info', sprintf(
            'Attribute re-file complete for filter list %s: %d product(s) looked at, %d rewritten.',
            (string) $state['version'],
            (int) ($state['seen'] ?? 0),
            (int) ($state['rewritten'] ?? 0)
        ));
    }

    /**
     * Counts a failure and queues the batch again after the backoff.
     *
     * @param array<string, mixed> $state The pass.
     * @param string $reason Why.
     * @param string $reference The backend's reference, or ''.
     *
     * @return void
     */
    private function backOff(array $state, string $reason, string $reference): void {

        $state['attempts']   = (int) ($state['attempts'] ?? 0) + 1;
        $state['reason']     = $reason;
        $state['updated_at'] = gmdate('c');

        $this->state->save($state);

        $delay = CategoryRefile::backoffSeconds((int) $state['attempts']);

        PluginLog::write('info', sprintf('Attribute re-file will retry in %d seconds: %s', $delay, $reason), $reference);

        $this->queue->ensureQueued($delay);
    }
}
