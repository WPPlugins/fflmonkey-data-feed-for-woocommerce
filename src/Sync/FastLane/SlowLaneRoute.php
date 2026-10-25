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

namespace Fflmonkey\Feed\Sync\FastLane;

use Fflmonkey\Feed\Support\Cursor;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Catalog\FastLaneResult;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;

/**
 * The slow lane for a price event, when the fast lane is off: a fetch per chunk and a full save per product.
 */
final class SlowLaneRoute {

    /**
     * @readonly
     *
     * @var Supersession
     */
    private $supersession;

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
     * @var RowParser
     */
    private $rowParser;

    /**
     * Wires the slow lane's collaborators.
     *
     * @param Supersession $supersession The per-product high-water marks.
     * @param BackendClient $client The catalog read API.
     * @param ProductMapper $mapper Payload to product description.
     * @param ProductWriter $writer Product description to WooCommerce.
     * @param RowParser $rowParser Parses the event's inline rows.
     */
    public function __construct(
        Supersession $supersession,
        BackendClient $client,
        ProductMapper $mapper,
        ProductWriter $writer,
        RowParser $rowParser
    ) {

        $this->supersession = $supersession;
        $this->client       = $client;
        $this->mapper       = $mapper;
        $this->writer       = $writer;
        $this->rowParser    = $rowParser;
    }

    /**
     * Applies the rows: stale products are refused before the fetch, the rest are fetched by chunk and written.
     *
     * @param list<array<string,mixed>> $rows The event's `products[]` entries.
     * @param string $cursor The event's outbox cursor.
     *
     * @return FastLaneResult What happened to each product.
     *
     * @throws BackendException When a fetch fails; what that chunk named was not applied.
     */
    public function apply(array $rows, string $cursor): FastLaneResult {

        $result = new FastLaneResult();
        $wanted = $this->current($rows, $cursor, $result);

        if ($wanted === []) {
            return $result;
        }

        foreach (array_chunk($wanted, BackendClient::MAX_IDS_PER_REQUEST) as $chunk) {
            $this->writeChunk($chunk, $cursor, $result);
        }

        return $result;
    }

    /**
     * The ids worth fetching: usable rows whose product the event does not move backwards.
     *
     * @param list<array<string,mixed>> $rows The event's `products[]` entries.
     * @param string $cursor The event's outbox cursor.
     * @param FastLaneResult $result Where the malformed and the stale are counted.
     *
     * @return list<int> Canonical ids, in row order.
     */
    private function current(array $rows, string $cursor, FastLaneResult $result): array {

        $wanted = [];

        foreach ($rows as $row) {
            $projection = $this->rowParser->parse($row, $result);

            if ($projection === null) {
                continue;
            }

            if (Cursor::isStale($cursor, $this->supersession->lastAppliedFor($projection->productId))) {
                $result->stale[] = $projection->productId;

                continue;
            }

            $wanted[] = $projection->productId;
        }

        return $wanted;
    }

    /**
     * Fetches one chunk and writes what came back. An id the catalog no longer returns is counted as unknown.
     *
     * @param list<int> $chunk At most MAX_IDS_PER_REQUEST canonical ids.
     * @param string $cursor The event's outbox cursor.
     * @param FastLaneResult $result Where the applied, the malformed and the unknown are counted.
     *
     * @return void
     *
     * @throws BackendException When the fetch fails.
     */
    private function writeChunk(array $chunk, string $cursor, FastLaneResult $result): void {

        $returned = [];

        foreach ($this->fetch($chunk) as $payload) {
            $canonicalId = $this->writeOne($payload, $cursor, $result);

            if ($canonicalId !== null) {
                $returned[] = $canonicalId;
            }
        }

        foreach (array_diff($chunk, $returned) as $missing) {
            $result->unknown[] = $missing;
        }
    }

    /**
     * Fetches the chunk's payloads, logging a failure before rethrowing it.
     *
     * @param list<int> $chunk Canonical ids.
     *
     * @return list<array<string,mixed>> Raw product payloads.
     *
     * @throws BackendException When the request fails.
     */
    private function fetch(array $chunk): array {

        try {
            return $this->client->fetchProductsByIds($chunk);
        } catch (BackendException $exception) {
            PluginLog::write('error', $exception->isPermanent()
                ? sprintf('Catalog fetch failed permanently: check the backend URL, license id and API token. %s', $exception->getMessage())
                : sprintf('Catalog fetch failed, will retry: %s', $exception->getMessage()), $exception->reference());

            throw $exception;
        }
    }

    /**
     * Maps and writes one payload. An unmappable one is counted as malformed and skipped.
     *
     * @param array<string,mixed> $payload One raw product payload.
     * @param string $cursor The event's outbox cursor, stamped on the product.
     * @param FastLaneResult $result Where the product is counted.
     *
     * @return int|null The canonical id written, or null when the payload was unusable.
     */
    private function writeOne(array $payload, string $cursor, FastLaneResult $result): ?int {

        try {
            $mapped = $this->mapper->map($payload);
        } catch (InvalidPayloadException $exception) {
            $result->malformed[] = 0;
            PluginLog::write('error', sprintf('Unmappable payload skipped: %s', $exception->getMessage()));

            return null;
        }

        $this->writer->write($mapped, $cursor);
        $result->applied[] = $mapped->canonicalId;

        return $mapped->canonicalId;
    }
}
