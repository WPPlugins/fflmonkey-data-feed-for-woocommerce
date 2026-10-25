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

namespace Fflmonkey\Feed\Sync\Recovery;

use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Events\Event;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Events\EventPayloads;
use Fflmonkey\Feed\Events\MalformedEventException;

/**
 * Puts one orphaned body back on its lane, or drops a body no lane could ever apply.
 */
final class BodyRequeue {

    /**
     * @readonly
     *
     * @var Queue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var EventPayloads
     */
    private $payloads;

    /**
     * @readonly
     *
     * @var AttemptCharger
     */
    private $charger;

    /**
     * Wires the re-queue.
     *
     * @param Queue $queue Where the event goes back on.
     * @param EventPayloads $payloads Where a body that cannot be used is dropped from.
     * @param AttemptCharger $charger Charges the turn before it is given.
     */
    public function __construct(Queue $queue, EventPayloads $payloads, AttemptCharger $charger) {

        $this->queue    = $queue;
        $this->payloads = $payloads;
        $this->charger  = $charger;
    }

    /**
     * Re-queues the body. The turn is charged before the enqueue, whether or not the enqueue succeeds.
     *
     * @param string $eventId The body's event id.
     * @param array{body:array<string,mixed>,attempts:int} $candidate The stored body and its attempt count.
     *
     * @return bool True when an action for the event is waiting now.
     */
    public function requeue(string $eventId, array $candidate): bool {

        try {
            $event = Event::fromArray($candidate['body']);
        } catch (MalformedEventException $exception) {
            // Retrying cannot fix an unparseable body, and leaving it would have every sweep look at it.
            PluginLog::write('error', sprintf('Dropping an unusable stored body for %s: %s', $eventId, $exception->getMessage()));
            $this->payloads->forget($eventId);

            return false;
        }

        $hook = Queue::hookFor($event);

        if ($hook === null) {
            // No lane acts on it, so it is a body that should not have been kept, not unfinished work.
            $this->payloads->forget($event->eventId);

            return false;
        }

        $this->charger->charge($eventId, $candidate['attempts']);

        return $this->queue->enqueueEvent($event, $hook);
    }
}
