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

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;
use Fflmonkey\Feed\Catalog\Refile\ImportedProductsPage;
use Fflmonkey\Feed\Catalog\FastLane\ProjectionRowReader;

/**
 * One bounded batch of the attribute re-file: the next page of imported products, fetched and their attributes written again.
 */
final class AttributeRefileBatch {

    /**
     * @readonly
     *
     * @var BackendClient
     */
    private $client;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var ProductWriter
     */
    private $writer;

    /**
     * @readonly
     *
     * @var ProductMapper
     */
    private $mapper;

    /**
     * @readonly
     *
     * @var FilterListStore
     */
    private $filters;

    /**
     * @readonly
     *
     * @var AttributeRefileState
     */
    private $state;

    /**
     * @readonly
     *
     * @var AttributeRefileGuard
     */
    private $guard;

    /**
     * @readonly
     *
     * @var AttributeRefileQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var AttributeRefileStops
     */
    private $stops;

    /**
     * @readonly
     *
     * @var int
     */
    private $batchSize;

    /**
     * Wires what a batch needs.
     *
     * @param BackendClient $client The catalog read API.
     * @param Settings $settings This store's settings.
     * @param ProductWriter $writer Writes a product's attributes.
     * @param ProductMapper $mapper Reads a payload's attributes.
     * @param FilterListStore $filters The filter list kept.
     * @param AttributeRefileState $state The re-file's options.
     * @param AttributeRefileGuard $guard Writes the pass under its lock.
     * @param AttributeRefileQueue $queue The batch queue.
     * @param AttributeRefileStops $stops Ends or backs off the pass.
     * @param int $batchSize Products per batch.
     */
    public function __construct(
        BackendClient $client,
        Settings $settings,
        ProductWriter $writer,
        ProductMapper $mapper,
        FilterListStore $filters,
        AttributeRefileState $state,
        AttributeRefileGuard $guard,
        AttributeRefileQueue $queue,
        AttributeRefileStops $stops,
        int $batchSize
    ) {

        $this->client    = $client;
        $this->settings  = $settings;
        $this->writer    = $writer;
        $this->mapper    = $mapper;
        $this->filters   = $filters;
        $this->state     = $state;
        $this->guard     = $guard;
        $this->queue     = $queue;
        $this->stops     = $stops;
        $this->batchSize = $batchSize;
    }

    /**
     * Runs the batch, if the pass is running for this licence, the licence is entitled and the list is the pass's.
     *
     * @return void
     */
    public function run(): void {

        $state = $this->state->load();

        if (($state['status'] ?? null) !== 'running') {
            return;
        }

        $stopReason = $this->stopReason($state);

        if ($stopReason !== null) {
            $this->guard->whilePassIsCurrent($state, function (array $current) use ($stopReason): void {

                $this->stops->stop($current, $stopReason);
            });

            return;
        }

        $page = (new ImportedProductsPage())->after((int) ($state['after'] ?? 0), $this->batchSize);

        if ($page === []) {
            $this->guard->whilePassIsCurrent($state, function (array $current): void {

                $this->stops->finish($current);
            });

            return;
        }

        $rewritten = $this->rewrite($page, $state);

        if ($rewritten === null) {
            return;
        }

        $this->guard->whilePassIsCurrent($state, function (array $current) use ($page, $rewritten): void {

            $this->recordProgress($current, $page, $rewritten);
        });
    }

    /**
     * Why the pass cannot go on, reading the filter list afresh for the batch.
     *
     * @param array<string, mixed> $state The pass.
     *
     * @return string|null The reason, or null when it can.
     */
    private function stopReason(array $state): ?string {

        if (($state['license_id'] ?? null) !== $this->settings->licenseId() || !$this->settings->canCallBackend()) {
            return 'The store is no longer connected to the licence this pass was for.';
        }

        if ((new LicenseState())->isBlocked()) {
            return 'The licence is not entitled; the pass waits for it to be active again.';
        }

        if ($this->filters->fresh()->version() !== (string) ($state['version'] ?? '')) {
            return 'The storefront filter list changed during the pass; the next heartbeat starts one toward the list kept now.';
        }

        return null;
    }

    /**
     * Fetches the page's products and writes the attributes of each one the backend answered for.
     *
     * @param array<int, int> $page Canonical ids by post id.
     * @param array<string, mixed> $state The pass.
     *
     * @return int|null How many products were rewritten, or null when the fetch failed.
     */
    private function rewrite(array $page, array $state): ?int {

        $ids = array_values(array_filter($page));

        if ($ids === []) {
            return 0;
        }

        try {
            $products = $this->client->fetchProductsByIds($ids);
        } catch (BackendException $exception) {
            $this->guard->whilePassIsCurrent($state, function (array $current) use ($exception): void {

                $this->stops->failed($current, $exception);
            });

            return null;
        }

        $filings   = $this->filingsById($products);
        $rewritten = 0;

        foreach ($page as $postId => $canonicalId) {
            // Absent from the response: left as it is. No answer is not "no attributes".
            if (!isset($filings[$canonicalId])) {
                continue;
            }

            $rewritten += $this->writer->rewriteAttributes($postId, $canonicalId, $filings[$canonicalId]['attributes'], $filings[$canonicalId]['inHouseStock']) ? 1 : 0;
        }

        return $rewritten;
    }

    /**
     * Each readable product's mapped attributes and the shop's own count they are filed from, by canonical id.
     *
     * @param list<array<string, mixed>> $products The raw payloads.
     *
     * @return array<int, array{attributes: list<array{name: string, slug: string, options: list<string>}>, inHouseStock: int|null}> By canonical id.
     */
    private function filingsById(array $products): array {

        $filings = [];

        foreach ($products as $payload) {
            try {
                $mapped = $this->mapper->map($payload);
            } catch (InvalidPayloadException $exception) {
                continue;
            }

            $filings[$mapped->canonicalId] = ['attributes' => $mapped->attributes, 'inHouseStock' => ProjectionRowReader::inHouseStock($payload)];
        }

        return $filings;
    }

    /**
     * Records the batch's progress and queues the next batch.
     *
     * @param array<string, mixed> $current The pass as it is now.
     * @param array<int, int> $page The page it handled.
     * @param int $rewritten How many products it rewrote.
     *
     * @return void
     */
    private function recordProgress(array $current, array $page, int $rewritten): void {

        $current['after']      = max(array_keys($page));
        $current['seen']       = (int) ($current['seen'] ?? 0) + count($page);
        $current['rewritten']  = (int) ($current['rewritten'] ?? 0) + $rewritten;
        $current['attempts']   = 0;
        $current['updated_at'] = gmdate('c');

        $this->state->save($current);
        $this->queue->ensureQueued();
    }
}
