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

namespace Fflmonkey\Feed\Catalog\Refile;

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Catalog\CategoryTree;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\CategoryNameResolver;

/**
 * One bounded batch of the re-file: the next page of imported products, fetched and filed, then the next batch queued.
 */
final class RefileBatch {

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
     * @var CategoryNameResolver
     */
    private $names;

    /**
     * @readonly
     *
     * @var ProductMapper
     */
    private $mapper;

    /**
     * @readonly
     *
     * @var RefileState
     */
    private $state;

    /**
     * @readonly
     *
     * @var RefileGuard
     */
    private $guard;

    /**
     * @readonly
     *
     * @var RefileQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var RefileStops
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
     * @param ProductWriter $writer Files a product.
     * @param CategoryNameResolver $names The category tree.
     * @param ProductMapper $mapper Reads a payload's category path.
     * @param RefileState $state The re-file's options.
     * @param RefileGuard $guard Writes the pass under its lock.
     * @param RefileQueue $queue The batch actions.
     * @param RefileStops $stops How a pass ends.
     * @param int $batchSize Products per batch.
     */
    public function __construct(
        BackendClient $client,
        Settings $settings,
        ProductWriter $writer,
        CategoryNameResolver $names,
        ProductMapper $mapper,
        RefileState $state,
        RefileGuard $guard,
        RefileQueue $queue,
        RefileStops $stops,
        int $batchSize
    ) {

        $this->client    = $client;
        $this->settings  = $settings;
        $this->writer    = $writer;
        $this->names     = $names;
        $this->mapper    = $mapper;
        $this->state     = $state;
        $this->guard     = $guard;
        $this->queue     = $queue;
        $this->stops     = $stops;
        $this->batchSize = $batchSize;
    }

    /**
     * Runs the batch, if the pass is running for this licence and the licence is entitled.
     *
     * @return void
     */
    public function run(): void {

        $state = $this->state->load();

        if (($state['status'] ?? null) !== 'running') {
            return;
        }

        if (($state['license_id'] ?? null) !== $this->settings->licenseId() || !$this->settings->canCallBackend()) {
            $this->stops->stop($state, 'The store is no longer connected to the licence this pass was for.');

            return;
        }

        if ((new LicenseState())->isBlocked()) {
            $this->stops->stop($state, 'The licence is not entitled; the pass waits for it to be active again.');

            return;
        }

        $state = $this->beginIfNeeded($state);

        if ($state === null) {
            return;
        }

        $page = (new ImportedProductsPage())->after((int) ($state['after'] ?? 0), $this->batchSize);

        if ($page === []) {
            $this->stops->finish($state);

            return;
        }

        $refiled = $this->refile($page, $state);

        if ($refiled === null) {
            return;
        }

        $this->recordProgress($state, $page, $refiled);
    }

    /**
     * Starts the pass against a fresh tree, or starts it over when the answers moved on while it ran.
     *
     * @param array<string, mixed> $state The pass.
     *
     * @return array<string, mixed>|null The pass, or null when the tree could not be fetched or the pass was restarted meanwhile.
     */
    private function beginIfNeeded(array $state): ?array {

        if (($state['version'] ?? null) === null) {
            try {
                $tree = $this->names->refresh();
            } catch (BackendException $exception) {
                $this->stops->failed($state, $exception);

                return null;
            }

            return $this->begin($state, $tree);
        }

        $current = $this->names->version();

        if ($current !== null && $current !== $state['version']) {
            return $this->begin($state, $this->names->tree());
        }

        return $state;
    }

    /**
     * Marks the start of the pass against a tree, unless it was restarted meanwhile.
     *
     * @param array<string, mixed> $state The pass as the batch read it.
     * @param CategoryTree $tree The tree the pass files against.
     *
     * @return array<string, mixed>|null The begun pass, or null when it was not this batch's to begin.
     */
    private function begin(array $state, CategoryTree $tree): ?array {

        $begun = null;

        $this->guard->whilePassIsCurrent($state, function (array $current) use ($tree, &$begun): void {

            $begun = $this->state->begin($current, $tree);
        });

        return $begun;
    }

    /**
     * Fetches the page's products and files each one the backend answered for.
     *
     * @param array<int, int> $page Canonical ids by post id.
     * @param array<string, mixed> $state The pass.
     *
     * @return int|null How many products moved, or null when the fetch failed.
     */
    private function refile(array $page, array $state): ?int {

        try {
            $products = $this->client->fetchProductsByIds(array_values($page));
        } catch (BackendException $exception) {
            $this->stops->failed($state, $exception);

            return null;
        }

        $paths   = $this->categoryPaths($products);
        $refiled = 0;

        foreach ($page as $postId => $canonicalId) {
            // Absent from the response: skipped, never moved. No answer is not "no category".
            if (!isset($paths[$canonicalId])) {
                continue;
            }

            $refiled += $this->writer->refileCategories($postId, $canonicalId, $paths[$canonicalId]) ? 1 : 0;
        }

        return $refiled;
    }

    /**
     * Each product's category path, by canonical id.
     *
     * @param list<array<string, mixed>> $products The payloads the backend answered.
     *
     * @return array<int, list<string>> Paths by canonical id.
     */
    private function categoryPaths(array $products): array {

        $paths = [];

        foreach ($products as $payload) {
            $canonicalId = $this->canonicalIdOf($payload);

            if ($canonicalId !== null) {
                $paths[$canonicalId] = $this->mapper->categoryPath($payload);
            }
        }

        return $paths;
    }

    /**
     * A payload's canonical id.
     *
     * @param array<string, mixed> $payload The payload.
     *
     * @return int|null The id, or null when it is not a positive integer.
     */
    private function canonicalIdOf(array $payload): ?int {

        $id = $payload['product_id'] ?? null;

        if (is_int($id) && $id > 0) {
            return $id;
        }

        return is_string($id) && preg_match('/^\d+$/', $id) === 1 && (int) $id > 0 ? (int) $id : null;
    }

    /**
     * Records the batch's progress over the pass as it is now, unless a heartbeat restarted it meanwhile, and queues the next batch.
     *
     * @param array<string, mixed> $state The pass this batch ran under.
     * @param array<int, int> $page The page filed.
     * @param int $refiled How many products moved.
     *
     * @return void
     */
    private function recordProgress(array $state, array $page, int $refiled): void {

        $this->guard->whilePassIsCurrent($state, function (array $current) use ($page, $refiled): void {

            $current['after']      = max(array_keys($page));
            $current['seen']       = (int) ($current['seen'] ?? 0) + count($page);
            $current['refiled']    = (int) ($current['refiled'] ?? 0) + $refiled;
            $current['attempts']   = 0;
            $current['updated_at'] = gmdate('c');
            $this->state->save($current);

            $this->queue->ensureQueued();
        });
    }
}
