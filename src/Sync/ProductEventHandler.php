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
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Events\ProcessedEvents;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Events\MalformedEventException;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;

/**
 * The slow lane: applies a `product.created` or `product.updated` event by fetching the product and writing it. Runs on Action Scheduler.
 */
final class ProductEventHandler {

    /**
     * @readonly
     *
     * @var BackendClient
     */
    private $client;

    /**
     * @readonly
     *
     * @var ProductMapper
     */
    private $mapper;

    /**
     * @readonly
     *
     * @var ProductWriter
     */
    private $writer;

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
     * @var EventPayloads
     */
    private $payloads;

    /**
     * Wires the lane.
     *
     * @param BackendClient $client The catalog read API.
     * @param ProductMapper $mapper Turns a catalog payload into a product.
     * @param ProductWriter $writer Writes the product through WooCommerce.
     * @param ProcessedEvents $processed The idempotency ledger.
     * @param Supersession $supersession The per-product high-water mark.
     * @param EventPayloads|null $payloads Where the queue's bodies are kept, or null for the default store.
     */
    public function __construct(
        BackendClient $client,
        ProductMapper $mapper,
        ProductWriter $writer,
        ProcessedEvents $processed,
        Supersession $supersession,
        ?EventPayloads $payloads = null
    ) {

        $this->client       = $client;
        $this->mapper       = $mapper;
        $this->writer       = $writer;
        $this->processed    = $processed;
        $this->supersession = $supersession;
        $this->payloads     = $payloads ?? new EventPayloads();
    }

    /**
     * Action Scheduler entry point: applies the event, or records why it was not applied.
     *
     * @param string $eventId The event id the queue carried.
     * @param array<string,mixed> $eventData The body, when the queue carried it; read from storage otherwise.
     *
     * @return void
     *
     * @throws BackendException When the catalog fetch fails: the event stays unrecorded, so the action fails and the backend may resend it.
     */
    public function handle(string $eventId, array $eventData = []): void {

        $event = $this->load($eventId, $eventData);

        if ($event === null || $this->processed->has($event->eventId)) {
            return;
        }

        if ($this->supersession->isStale($event)) {
            $this->supersession->recordSkipped();
            $this->processed->record($event, ProcessedEvents::STATUS_SKIPPED_STALE, $event->productId());

            return;
        }

        $productId = $event->productId();

        if ($productId === null) {
            PluginLog::write('warning', sprintf('Event %s carries no product id; ignoring.', $event->eventId));
            $this->processed->record($event, ProcessedEvents::STATUS_IGNORED);

            return;
        }

        $payloads = $this->fetch($productId);

        if ($payloads === []) {
            PluginLog::write('info', sprintf('Product %d is not in the license visible set; nothing written.', $productId));
            $this->processed->record($event, ProcessedEvents::STATUS_IGNORED, $productId);

            return;
        }

        if (!$this->write($payloads, $event, $productId)) {
            return;
        }

        // Recorded only once the write is durable.
        $this->processed->record($event, ProcessedEvents::STATUS_APPLIED, $productId);

        $this->payloads->forget($event->eventId);
    }

    /**
     * The event, from the body the queue carried or from storage.
     *
     * @param string $eventId The event id.
     * @param array<string,mixed> $eventData The body the queue carried, or an empty array.
     *
     * @return Event|null The event, or null when there is no body or it does not parse; both are logged and neither is recorded.
     */
    private function load(string $eventId, array $eventData): ?Event {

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
     * The product's catalog rows, visible to this licence.
     *
     * @param int $productId The canonical product id.
     *
     * @return list<array<string,mixed>> The payloads, empty when the licence cannot see the product.
     *
     * @throws BackendException Re-thrown after logging, so the action fails rather than looking done.
     */
    private function fetch(int $productId): array {

        try {
            return $this->client->fetchProductsByIds([$productId]);
        } catch (BackendException $exception) {
            PluginLog::write('error', $exception->isPermanent()
                ? sprintf(
                    'Catalog fetch for product %d failed permanently: check the backend URL, license id and API token. %s',
                    $productId,
                    $exception->getMessage()
                )
                : sprintf('Catalog fetch for product %d failed, will retry: %s', $productId, $exception->getMessage()), $exception->reference());

            throw $exception;
        }
    }

    /**
     * Maps and writes each payload in turn, stamped with the event's cursor.
     *
     * @param list<array<string,mixed>> $payloads The catalog rows.
     * @param Event $event The event being applied.
     * @param int $productId The canonical product id.
     *
     * @return bool False when a payload could not be mapped, which is recorded as ignored.
     */
    private function write(array $payloads, Event $event, int $productId): bool {

        foreach ($payloads as $payload) {
            try {
                $mapped = $this->mapper->map($payload);
            } catch (InvalidPayloadException $exception) {
                PluginLog::write('error', sprintf('Unmappable payload for product %d: %s', $productId, $exception->getMessage()));
                $this->processed->record($event, ProcessedEvents::STATUS_IGNORED, $productId);

                return false;
            }

            $this->writer->write($mapped, $event->cursor);
        }

        return true;
    }
}
