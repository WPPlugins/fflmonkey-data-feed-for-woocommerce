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

namespace Fflmonkey\Feed\Sync\Catchup;

use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Events\Event;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Events\EventPayloads;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Events\ProcessedEvents;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Events\MalformedEventException;

/**
 * Pulls the events the store missed since a cursor and queues them exactly as delivered ones: same ledger, same supersession check.
 */
final class ReplayEvents {

    /** Pages per call, so a store months behind cannot spin forever in one request. */
    private const MAX_PAGES = 50;

    /**
     * @readonly
     *
     * @var BackendClient
     */
    private $client;

    /**
     * @readonly
     *
     * @var ProcessedEvents
     */
    private $processed;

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
     * Wires the replay.
     *
     * @param BackendClient $client The events read API.
     * @param ProcessedEvents $processed The idempotency ledger.
     * @param Queue $queue The event queue.
     * @param EventPayloads|null $payloads Where a queued body is kept, or null for the default store.
     */
    public function __construct(
        BackendClient $client,
        ProcessedEvents $processed,
        Queue $queue,
        ?EventPayloads $payloads = null
    ) {

        $this->client    = $client;
        $this->processed = $processed;
        $this->queue     = $queue;
        $this->payloads  = $payloads ?? new EventPayloads();
    }

    /**
     * Queues every undecided event after the cursor, page by page.
     *
     * @param string $cursor The cursor to replay from.
     * @param int $maxPages Pages to read at most.
     *
     * @return int Events queued.
     */
    public function since(string $cursor, int $maxPages = self::MAX_PAGES): int {

        $licenseState = new LicenseState();

        if ($licenseState->isBlocked()) {
            PluginLog::write('warning', 'Catch-up skipped: licence is not entitled.');

            return 0;
        }

        $enqueued = 0;
        $pages    = 0;
        $next     = null;

        do {
            $page = $this->fetchPage($cursor, $licenseState);

            if ($page === null) {
                return $enqueued;
            }

            // A successful pull of a gated endpoint proves entitlement.
            $licenseState->clear();

            $enqueued += $this->enqueuePage($page['events']);

            $pages++;
            $next   = $page['next_cursor'];
            $cursor = $next === null ? $cursor : (string) $next;
        } while ($page['has_more'] && $next !== null && $pages < $maxPages);

        if ($enqueued > 0) {
            PluginLog::write('info', sprintf('Catch-up enqueued %d event(s) over %d page(s).', $enqueued, $pages));
        }

        return $enqueued;
    }

    /**
     * One page of events, recording a 403 that carries a licence state.
     *
     * @param string $cursor The cursor to read from.
     * @param LicenseState $licenseState Where a licence state is recorded.
     *
     * @return array{events: list<array<string,mixed>>, next_cursor: int|null, has_more: bool}|null The page, or null when the fetch failed.
     */
    private function fetchPage(string $cursor, LicenseState $licenseState): ?array {

        try {
            return $this->client->fetchEvents($cursor);
        } catch (BackendException $exception) {
            if ($exception->licenseState() !== null) {
                $licenseState->record($exception->licenseState(), $exception->getMessage(), 'pull_403');
            }

            PluginLog::write('error', 'Catch-up failed at cursor ' . $cursor . ': ' . $exception->getMessage(), $exception->reference());

            return null;
        }
    }

    /**
     * Queues a page's events.
     *
     * @param list<array<string,mixed>> $rawEvents The events as the API sent them.
     *
     * @return int How many were queued.
     */
    private function enqueuePage(array $rawEvents): int {

        $enqueued = 0;

        foreach ($rawEvents as $raw) {
            if ($this->enqueueOne($raw)) {
                $enqueued++;
            }
        }

        return $enqueued;
    }

    /**
     * Stores the body, then queues the event on its lane. Decided, unroutable and unparseable events are skipped.
     *
     * @param array<string,mixed> $raw The event as the API sent it.
     *
     * @return bool True when the event was queued.
     */
    private function enqueueOne(array $raw): bool {

        try {
            $event = Event::fromArray($raw);
        } catch (MalformedEventException $exception) {
            PluginLog::write('warning', 'Skipped an unparseable replayed event: ' . $exception->getMessage());

            return false;
        }

        if ($this->processed->has($event->eventId)) {
            return false;
        }

        $hook = Queue::hookFor($event);

        if ($hook === null) {
            return false;
        }

        if (!$this->payloads->put($event->eventId, $raw)) {
            PluginLog::write('error', 'Could not store the body of replayed event ' . $event->eventId . '; leaving it for the next catch-up.');

            return false;
        }

        if ($this->queue->enqueueEvent($event, $hook)) {
            return true;
        }

        $this->payloads->forget($event->eventId);

        return false;
    }
}
