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
use Fflmonkey\Feed\Events\EventPayloads;
use Fflmonkey\Feed\Sync\Recovery\BodyRequeue;
use Fflmonkey\Feed\Sync\Recovery\AttemptCharger;
use Fflmonkey\Feed\Sync\Recovery\OrphanedBodies;

/**
 * Re-queues events that were acknowledged but never applied. Runs first on the hourly heartbeat.
 */
final class RecoverOrphanedEvents {

    /** How long a body sits unfinished before it counts as orphaned: the walk's own stall threshold. */
    public const MIN_AGE_SECONDS = 900;

    /** Bodies per sweep. Bounds one pass; the attempt order and ceiling bound the rest. */
    public const LIMIT = 100;

    /** Sweeps a body gets before it is given up on, well inside the body's seven-day retention. */
    public const MAX_ATTEMPTS = 10;

    /**
     * @readonly
     *
     * @var OrphanedBodies
     */
    private $orphanedBodies;

    /**
     * @readonly
     *
     * @var BodyRequeue
     */
    private $requeue;

    /**
     * Wires the sweep.
     *
     * @param Queue $queue Where an event goes back on.
     * @param EventPayloads|null $payloads The stored bodies, or null for the default.
     */
    public function __construct(Queue $queue, ?EventPayloads $payloads = null) {

        $this->orphanedBodies = new OrphanedBodies();
        $this->requeue        = new BodyRequeue(
            $queue,
            $payloads ?? new EventPayloads(),
            new AttemptCharger(self::MIN_AGE_SECONDS, self::MAX_ATTEMPTS)
        );
    }

    /**
     * Sweeps once.
     *
     * @param int $limit Bodies at most.
     * @param int $minAgeSeconds The age floor; overridable so a test does not have to wait.
     *
     * @return int Events re-queued.
     */
    public function __invoke(int $limit = self::LIMIT, int $minAgeSeconds = self::MIN_AGE_SECONDS): int {

        $requeued = 0;

        foreach ($this->orphanedBodies->select($limit, $minAgeSeconds, self::MAX_ATTEMPTS) as $eventId => $candidate) {
            if ($this->requeue->requeue((string) $eventId, $candidate)) {
                $requeued++;
            }
        }

        if ($requeued > 0) {
            PluginLog::write('warning', sprintf(
                'Re-queued %d event(s) that were acknowledged but never applied. '
                    . 'Each one is a worker that died part-way through; check the failed actions under '
                    . 'WooCommerce -> Status -> Scheduled Actions for why.',
                $requeued
            ));
        }

        return $requeued;
    }
}
