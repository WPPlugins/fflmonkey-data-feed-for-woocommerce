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

use Fflmonkey\Feed\Events\Event;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Events\EventPayloads;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Events\ProcessedEvents;
use Fflmonkey\Feed\Events\MalformedEventException;

/**
 * Applies the licence lifecycle events (`license.activated`, `.suspended`, `.canceled`) to the recorded licence state. Runs on Action Scheduler.
 */
final class LicenseEventHandler {

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $state;

    /**
     * @readonly
     *
     * @var ProcessedEvents
     */
    private $processed;

    /**
     * @readonly
     *
     * @var EventPayloads
     */
    private $payloads;

    /**
     * @readonly
     *
     * @var LicenseEventMark
     */
    private $mark;

    /**
     * Wires the lane.
     *
     * @param LicenseState $state The store's recorded licence state.
     * @param ProcessedEvents $processed The idempotency ledger.
     * @param EventPayloads|null $payloads Where the queue's bodies are kept, or null for the default store.
     * @param LicenseEventMark|null $mark The newest licence state applied, or null for the stored one.
     */
    public function __construct(LicenseState $state, ProcessedEvents $processed, ?EventPayloads $payloads = null, ?LicenseEventMark $mark = null) {

        $this->state     = $state;
        $this->processed = $processed;
        $this->payloads  = $payloads ?? new EventPayloads();
        $this->mark      = $mark ?? new LicenseEventMark();
    }

    /**
     * Action Scheduler entry point: applies the event once, unless a newer licence state is already applied, and records it.
     *
     * @param string $eventId The event id the queue carried.
     * @param array<string,mixed> $eventData The body, when the queue carried it; read from storage otherwise.
     *
     * @return void
     */
    public function handle(string $eventId, array $eventData = []): void {

        $event = $this->load($eventId, $eventData);

        if ($event === null || $this->processed->has($event->eventId)) {
            return;
        }

        if ($this->mark->isStale($event->cursor)) {
            $this->processed->record($event);

            PluginLog::write('info', sprintf('Skipped %s (%s): a newer licence state is already applied.', $event->eventType, $event->eventId));

            return;
        }

        $this->apply($event);

        $this->mark->advance($event->cursor);
        $this->processed->record($event);

        PluginLog::write('info', sprintf('Applied %s (%s).', $event->eventType, $event->eventId));
    }

    /**
     * The event, from the body the queue carried or from storage.
     *
     * @param string $eventId The event id.
     * @param array<string,mixed> $eventData The body the queue carried, or an empty array.
     *
     * @return Event|null The event, or null when there is no body or it does not parse; both are logged.
     */
    private function load(string $eventId, array $eventData): ?Event {

        if ($eventData === []) {
            $eventData = $this->payloads->get($eventId) ?? [];
        }

        if ($eventData === []) {
            PluginLog::write('error', sprintf('Licence event %s has no stored payload; nothing to apply.', $eventId));

            return null;
        }

        try {
            return Event::fromArray($eventData);
        } catch (MalformedEventException $exception) {
            PluginLog::write('error', 'Unparseable licence event: ' . $exception->getMessage());

            return null;
        }
    }

    /**
     * Moves the recorded state the way the event says; any other event type changes nothing.
     *
     * @param Event $event The licence event.
     *
     * @return void
     */
    private function apply(Event $event): void {

        if ($event->eventType === 'license.activated') {
            $this->state->clear();

            return;
        }

        if ($event->eventType === 'license.suspended') {
            $this->state->record(LicenseState::STATE_SUSPENDED, self::cause($event, 'license.suspended'), 'event');

            return;
        }

        if ($event->eventType === 'license.canceled') {
            $this->state->record(LicenseState::STATE_CANCELED, self::cause($event, 'license.canceled'), 'event');
        }
    }

    /**
     * The reason the event carries, or the event type when it carries none.
     *
     * @param Event $event The licence event.
     * @param string $fallback What to record when the payload has no cause.
     *
     * @return string The reason to record.
     */
    private static function cause(Event $event, string $fallback): string {

        $cause = $event->payload['cause'] ?? null;

        return is_string($cause) && $cause !== '' ? $cause : $fallback;
    }
}
