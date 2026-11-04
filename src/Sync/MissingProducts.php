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

use Fflmonkey\Feed\Support\Cursor;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;
use Fflmonkey\Feed\Sync\InitialSync\SyncStateStore;

/**
 * Creates the products a price event made visible that this store does not have, fifty per Action Scheduler action.
 */
final class MissingProducts {

    public const HOOK = 'fflmonkey_feed_create_missing_products';

    /** Products per action: the walk's page size. */
    private const CHUNK = 50;

    /** Seconds of PHP time each action restarts the clock with. */
    private const TIME_LIMIT = 120;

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
     * @var Supersession
     */
    private $supersession;

    /**
     * @readonly
     *
     * @var SyncStateStore
     */
    private $walkState;

    /**
     * Wires the action.
     *
     * @param BackendClient $client The catalog read API.
     * @param ProductMapper $mapper Turns a catalog payload into a product.
     * @param ProductWriter $writer Writes the product through WooCommerce.
     * @param Supersession $supersession The per-product high-water mark.
     * @param SyncStateStore $walkState The walk's state.
     */
    public function __construct(
        BackendClient $client,
        ProductMapper $mapper,
        ProductWriter $writer,
        Supersession $supersession,
        SyncStateStore $walkState
    ) {

        $this->client       = $client;
        $this->mapper       = $mapper;
        $this->writer       = $writer;
        $this->supersession = $supersession;
        $this->walkState    = $walkState;
    }

    /**
     * Queues the creation of these products, as of the event at this cursor. Nothing without Action Scheduler.
     *
     * @param list<int> $productIds The canonical product ids.
     * @param string $cursor The event's cursor.
     *
     * @return void
     */
    public static function enqueue(array $productIds, string $cursor): void {

        if ($productIds === [] || !function_exists('as_enqueue_async_action')) {
            return;
        }

        foreach (array_chunk(array_values(array_unique($productIds)), self::CHUNK) as $chunk) {
            as_enqueue_async_action(self::HOOK, [$chunk, $cursor], Queue::GROUP);
        }
    }

    /**
     * Action Scheduler entry point: fetches the products still wanted and writes the visible ones.
     *
     * @param list<int> $productIds The canonical product ids.
     * @param string $cursor The event's cursor.
     *
     * @return void
     *
     * @throws BackendException When the fetch fails: nothing was written, and the next price event queues these again.
     */
    public function handle(array $productIds, string $cursor): void {

        if (function_exists('wc_set_time_limit')) {
            wc_set_time_limit(self::TIME_LIMIT);
        }

        $wanted = $this->stillWanted($productIds, $cursor);

        if ($wanted === []) {
            return;
        }

        $created = $this->write($this->fetch($wanted), $cursor);

        PluginLog::write('info', sprintf(
            'Wrote %d of %d product(s) a price event made visible; the rest are not visible to this licence now.',
            $created,
            count($wanted)
        ));
    }

    /**
     * The ids the store still lacks as of the cursor: a product that arrived meanwhile carries a newer mark, and a running walk brings those still ahead of it.
     *
     * @param list<int> $productIds The canonical product ids.
     * @param string $cursor The event's cursor.
     *
     * @return list<int> The ids to fetch.
     */
    private function stillWanted(array $productIds, string $cursor): array {

        $walk   = $this->walkState->load();
        $wanted = [];

        foreach ($productIds as $productId) {
            $productId = (int) $productId;

            if ($productId > 0 && !$walk->willReach($productId) && !Cursor::isStale($cursor, $this->supersession->lastAppliedFor($productId))) {
                $wanted[] = $productId;
            }
        }

        return $wanted;
    }

    /**
     * The catalog rows for these ids.
     *
     * @param list<int> $wanted The ids to fetch.
     *
     * @return list<array<string,mixed>> The payloads, hidden rows included.
     *
     * @throws BackendException Re-thrown after logging, so Action Scheduler records the failure.
     */
    private function fetch(array $wanted): array {

        try {
            return $this->client->fetchProductsByIds($wanted);
        } catch (BackendException $exception) {
            PluginLog::write('error', sprintf(
                'Could not fetch %d product(s) to create: %s',
                count($wanted),
                $exception->getMessage()
            ), $exception->reference());

            throw $exception;
        }
    }

    /**
     * Writes the visible payloads, stamped with the cursor. A product hidden again since the event is skipped, not drafted.
     *
     * @param list<array<string,mixed>> $payloads The catalog rows.
     * @param string $cursor The event's cursor.
     *
     * @return int How many were written.
     */
    private function write(array $payloads, string $cursor): int {

        $created = 0;

        $this->writer->primeImageLookups($payloads);

        try {
            foreach ($payloads as $payload) {
                try {
                    $mapped = $this->mapper->map($payload);
                } catch (InvalidPayloadException $exception) {
                    PluginLog::write('error', sprintf('Unmappable payload skipped: %s', $exception->getMessage()));

                    continue;
                }

                if (!$mapped->isVisible()) {
                    continue;
                }

                $this->writer->write($mapped, $cursor);
                $created++;
            }
        } finally {
            $this->writer->forgetImageLookups();
        }

        return $created;
    }
}
