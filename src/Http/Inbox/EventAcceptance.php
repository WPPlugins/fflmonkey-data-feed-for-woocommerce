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

namespace Fflmonkey\Feed\Http\Inbox;

use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Events\Event;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Events\EventPayloads;
use Fflmonkey\Feed\Events\ProcessedEvents;

/**
 * Decides one event: a duplicate, a stale one and a type with no lane are acknowledged; the rest is stored and queued.
 */
final class EventAcceptance {

    /**
     * @readonly
     *
     * @var ProcessedEvents
     */
    private $processed;

    /**
     * @readonly
     *
     * @var Supersession
     */
    private $supersession;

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
     * Takes the ledger, the supersession check, the queue and the body store.
     *
     * @param ProcessedEvents $processed The idempotency ledger.
     * @param Supersession $supersession The per-product cursor check.
     * @param Queue $queue Action Scheduler.
     * @param EventPayloads $payloads Where the body waits for its handler.
     */
    public function __construct(
        ProcessedEvents $processed,
        Supersession $supersession,
        Queue $queue,
        EventPayloads $payloads
    ) {

        $this->processed    = $processed;
        $this->supersession = $supersession;
        $this->queue        = $queue;
        $this->payloads     = $payloads;
    }

    /**
     * The acknowledgement for one event.
     *
     * A stale event is skipped without a ledger row: the handler decides again before the write, and that decision is the one that counts.
     *
     * @param Event $event The event.
     *
     * @return array{event_id:string,status:string,code:string,retry?:bool} The entry for the answer.
     */
    public function decide(Event $event): array {

        if ($this->processed->has($event->eventId)) {
            return Acknowledgement::handled($event->eventId, 'duplicate');
        }

        if ($this->supersession->isStale($event)) {
            $this->supersession->recordSkipped();

            return Acknowledgement::handled($event->eventId, 'skipped_stale');
        }

        $hook = Queue::hookFor($event);

        if ($hook === null) {
            $this->processed->record($event, ProcessedEvents::STATUS_IGNORED, $event->productId());

            return Acknowledgement::handled($event->eventId, 'ignored');
        }

        return $this->queueOn($hook, $event);
    }

    /**
     * Stores the body, then queues the id alone; when either fails nothing is kept and the event stays owed.
     *
     * @param string $hook The lane.
     * @param Event $event The event.
     *
     * @return array{event_id:string,status:string,code:string,retry?:bool} `queued`, or the retry entry.
     */
    private function queueOn(string $hook, Event $event): array {

        if (!$this->payloads->put($event->eventId, EventSerializer::serialize($event))) {
            return self::owed($event, 'payload_unavailable');
        }

        if (!$this->queue->enqueueEvent($event, $hook)) {
            $this->payloads->forget($event->eventId);

            return self::owed($event, 'queue_unavailable');
        }

        return Acknowledgement::handled($event->eventId, 'queued');
    }

    /**
     * An event this store could not keep, logged under a reference; the backend delivers it again.
     *
     * @param Event $event The event.
     * @param string $code `payload_unavailable` or `queue_unavailable`.
     *
     * @return array{event_id:string,status:string,code:string,retry:bool} The entry.
     */
    private static function owed(Event $event, string $code): array {

        PluginLog::write('error', sprintf('Inbox could not keep event %s (%s, %s); it asked for the delivery again.', $event->eventId, $event->eventType, $code));

        return Acknowledgement::owed($event->eventId, $code);
    }
}
