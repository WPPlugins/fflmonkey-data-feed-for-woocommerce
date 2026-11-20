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
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Events\EventPayloads;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Catalog\FastLaneResult;
use Fflmonkey\Feed\Catalog\FastLaneWriter;
use Fflmonkey\Feed\Events\ProcessedEvents;
use Fflmonkey\Feed\Catalog\PriceProjection;
use Fflmonkey\Feed\Sync\FastLane\RowParser;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Sync\FastLane\LedgerStatus;
use Fflmonkey\Feed\Sync\Heartbeat\WalkStarter;
use Fflmonkey\Feed\Sync\FastLane\FastLaneRoute;
use Fflmonkey\Feed\Sync\FastLane\SlowLaneRoute;
use Fflmonkey\Feed\Sync\InitialSync\InitialSync;
use Fflmonkey\Feed\Events\MalformedEventException;
use Fflmonkey\Feed\Sync\InitialSync\SyncStateStore;
use Fflmonkey\Feed\Sync\FastLane\UnknownProductHandOff;

/**
 * Applies `merchant_price.recomputed` from Action Scheduler: the inline projection down the fast lane, or the slow lane when it is off, then one ledger row for the event.
 */
final class MerchantPriceEventHandler {

    public const EVENT_TYPE = 'merchant_price.recomputed';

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
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var EventPayloads
     */
    private $payloads;

    /**
     * @readonly
     *
     * @var FastLaneRoute
     */
    private $fastLaneRoute;

    /**
     * @readonly
     *
     * @var SlowLaneRoute
     */
    private $slowLaneRoute;

    /**
     * @readonly
     *
     * @var UnknownProductHandOff
     */
    private $handOff;

    /**
     * Wires both lanes.
     *
     * @param FastLaneWriter $fastLane Writes projections straight into the tables.
     * @param ProcessedEvents $processed The idempotency ledger.
     * @param Supersession $supersession The per-product high-water marks and the skipped-stale counter.
     * @param Settings $settings Where the fast-lane toggle is read.
     * @param BackendClient $client The catalog read API, for the slow lane.
     * @param ProductMapper $mapper Payload to product description, for the slow lane.
     * @param ProductWriter $writer Product description to WooCommerce, for the slow lane.
     * @param EventPayloads|null $payloads Where queued event bodies are kept, or the default store.
     * @param InitialSync|null $initialSync The walk an event starts when none has, or null to leave that to the heartbeat.
     */
    public function __construct(
        FastLaneWriter $fastLane,
        ProcessedEvents $processed,
        Supersession $supersession,
        Settings $settings,
        BackendClient $client,
        ProductMapper $mapper,
        ProductWriter $writer,
        ?EventPayloads $payloads = null,
        ?InitialSync $initialSync = null
    ) {

        $rowParser = new RowParser();

        $this->processed     = $processed;
        $this->supersession  = $supersession;
        $this->settings      = $settings;
        $this->payloads      = $payloads ?? new EventPayloads();
        $this->fastLaneRoute = new FastLaneRoute($fastLane, $rowParser);
        $this->slowLaneRoute = new SlowLaneRoute($supersession, $client, $mapper, $writer, $rowParser);
        $this->handOff       = new UnknownProductHandOff(new SyncStateStore(), new WalkStarter($initialSync));
    }

    /**
     * Action Scheduler entry point. The action carries the event id; the body comes from the payload store unless handed over directly.
     *
     * @param string $eventId The event's id.
     * @param array<string,mixed> $eventData The event's body, when the action carries it.
     *
     * @return void
     *
     * @throws BackendException When the slow lane's fetch fails: nothing is recorded, so the action retries.
     */
    public function handle(string $eventId, array $eventData = []): void {

        $event = $this->queuedEvent($eventId, $eventData);

        if ($event === null) {
            return;
        }

        if ($this->processed->has($event->eventId)) {
            return;
        }

        $rows = PriceProjection::rowsIn($event->payload);

        if ($rows === []) {
            $this->recordEmpty($event);

            return;
        }

        $result = $this->apply($rows, $event->cursor);

        $this->finish($event, $rows, $result);
    }

    /**
     * The event an action names: its body from the action, else from the payload store.
     *
     * @param string $eventId The event's id.
     * @param array<string,mixed> $eventData The body the action carries, if any.
     *
     * @return Event|null The parsed event, or null when there is no body or it does not parse. Both are logged, neither is recorded.
     */
    private function queuedEvent(string $eventId, array $eventData): ?Event {

        if ($eventData === []) {
            $eventData = $this->payloads->get($eventId) ?? [];
        }

        if ($eventData === []) {
            PluginLog::write('error', sprintf(
                'Event %s has no stored payload; nothing to apply. It was never recorded, so the backend can still resend it.',
                $eventId
            ));

            return null;
        }

        try {
            return Event::fromArray($eventData);
        } catch (MalformedEventException $exception) {
            PluginLog::write('error', sprintf('Discarding unparseable queued event %s: %s', $eventId, $exception->getMessage()));

            return null;
        }
    }

    /**
     * Records an event with no inline `products[]` as ignored: there is nothing to apply without a fetch.
     *
     * @param Event $event The event.
     *
     * @return void
     */
    private function recordEmpty(Event $event): void {

        PluginLog::write('warning', sprintf(
            'Event %s carries no inline products[]; nothing to apply on the fast lane.',
            $event->eventId
        ));
        $this->processed->record($event, ProcessedEvents::STATUS_IGNORED);
    }

    /**
     * Applies the rows down the lane the toggle names, decided per event at apply time.
     *
     * @param list<array<string,mixed>> $rows The event's `products[]` entries.
     * @param string $cursor The event's outbox cursor.
     *
     * @return FastLaneResult What happened to each product.
     */
    private function apply(array $rows, string $cursor): FastLaneResult {

        if ($this->settings->fastLaneEnabled()) {
            return $this->fastLaneRoute->apply($rows, $cursor);
        }

        return $this->slowLaneRoute->apply($rows, $cursor);
    }

    /**
     * Counts the stale, hands off the unknown, queues the photos and the In store filing, records the ledger row, then drops the body.
     *
     * @param Event $event The event.
     * @param list<array<string,mixed>> $rows The event's `products[]` entries.
     * @param FastLaneResult $result What happened to each product.
     *
     * @return void
     */
    private function finish(Event $event, array $rows, FastLaneResult $result): void {

        if ($result->stale !== []) {
            $this->supersession->recordSkipped(count($result->stale));
        }

        if ($result->unknown !== []) {
            $this->handOff->handOff($event, $rows, $result->unknown);
        }

        PhotoRestore::enqueue($result->withoutPhotos);
        InStoreRefile::enqueue($result->inStoreChanged);

        // The ledger row before the body: a crash between the two leaves an event that retries, never one recorded without its effect.
        $this->processed->record($event, LedgerStatus::of($result));
        $this->payloads->forget($event->eventId);

        PluginLog::write('info', sprintf('Event %s: %s.', $event->eventId, $result->summary()));
    }
}
