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

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;
use Fflmonkey\Feed\Catalog\FastLane\ProjectionRowReader;

/**
 * Files products under or out of "Availability: In store" after the fast lane saw the shop's own stock cross zero, fifty per Action Scheduler action.
 */
final class InStoreRefile {

    public const HOOK = 'fflmonkey_feed_refile_in_store';

    /** Products per action: the walk's page size. */
    private const CHUNK = 50;

    /** Tries before the next crossing has to ask again. */
    private const MAX_ATTEMPTS = 5;

    /** Seconds before a failed fetch is tried again. */
    private const RETRY_SECONDS = 3600;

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
     * @var ProductLocator
     */
    private $locator;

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
     * Wires the action.
     *
     * @param BackendClient $client The catalog read API.
     * @param ProductMapper $mapper Turns a catalog payload into a product.
     * @param ProductLocator $locator Finds the posts.
     * @param ProductWriter $writer Writes a product's attributes and saves it.
     * @param Supersession|null $supersession Reads each product's event mark, or the default.
     */
    public function __construct(BackendClient $client, ProductMapper $mapper, ProductLocator $locator, ProductWriter $writer, ?Supersession $supersession = null) {

        $this->client       = $client;
        $this->mapper       = $mapper;
        $this->locator      = $locator;
        $this->writer       = $writer;
        $this->supersession = $supersession ?? new Supersession($locator);
    }

    /**
     * Queues these products. Nothing without Action Scheduler.
     *
     * @param list<int> $productIds The canonical product ids.
     *
     * @return void
     */
    public static function enqueue(array $productIds): void {

        if ($productIds === [] || !function_exists('as_enqueue_async_action')) {
            return;
        }

        foreach (array_chunk(array_values(array_unique($productIds)), self::CHUNK) as $chunk) {
            as_enqueue_async_action(self::HOOK, [$chunk, 1], Queue::GROUP);
        }
    }

    /**
     * Action Scheduler entry point: fetches the products, writes their attributes as the catalog states them now, and queues again a product an event reached during the read.
     *
     * @param list<int> $productIds The canonical product ids.
     * @param int $attempt Which try this is.
     *
     * @return void
     */
    public function handle(array $productIds, int $attempt = 1): void {

        if ((new CatalogueRemoval())->isMarked()) {
            return;
        }

        $posts = $this->locator->findManyByCanonicalId(array_map('intval', $productIds));

        if ($posts === []) {
            return;
        }

        $marksBefore = $this->supersession->marksFor(array_values($posts));

        try {
            $payloads = $this->client->fetchProductsByIds(array_keys($posts));
        } catch (BackendException $exception) {
            $this->retryLater(array_keys($posts), $attempt, $exception->getMessage(), $exception->reference());

            return;
        }

        $saved = [];

        foreach ($payloads as $payload) {
            $canonicalId = $this->refile($payload, $posts);

            if ($canonicalId !== null) {
                $saved[$canonicalId] = $posts[$canonicalId];
            }
        }

        self::enqueue($this->reachedDuringTheRead($saved, $marksBefore));
    }

    /**
     * Writes one product's attributes from its catalog row; a row that does not state the shop's own count changes nothing.
     *
     * @param array<string, mixed> $payload The catalog row.
     * @param array<int, int> $posts Post ids by canonical id.
     *
     * @return int|null The canonical id when the product was saved, else null.
     */
    private function refile(array $payload, array $posts): ?int {

        if (ProjectionRowReader::inHouseStock($payload) === null) {
            return null;
        }

        try {
            $mapped = $this->mapper->map($payload);
        } catch (InvalidPayloadException $exception) {
            PluginLog::write('error', sprintf('Unmappable payload skipped: %s', $exception->getMessage()));

            return null;
        }

        $postId = $posts[$mapped->canonicalId] ?? null;

        if ($postId === null) {
            return null;
        }

        $isSaved = $this->writer->rewriteAttributes($postId, $mapped->canonicalId, $mapped->attributes, ProjectionRowReader::inHouseStock($payload));

        return $isSaved ? $mapped->canonicalId : null;
    }

    /**
     * The saved products whose event mark moved since the read began: their filing may come from a row older than an event already applied.
     *
     * @param array<int, int> $saved Post ids by canonical id, of the products saved.
     * @param array<int, string> $marksBefore Each post's mark before the read.
     *
     * @return list<int> Their canonical ids.
     */
    private function reachedDuringTheRead(array $saved, array $marksBefore): array {

        $marksAfter = $this->supersession->marksFor(array_values($saved));
        $reached    = [];

        foreach ($saved as $canonicalId => $postId) {
            if (($marksAfter[$postId] ?? null) !== ($marksBefore[$postId] ?? null)) {
                $reached[] = $canonicalId;
            }
        }

        return $reached;
    }

    /**
     * Tries again later, a few times.
     *
     * @param list<int> $canonicalIds The products.
     * @param int $attempt The try that failed.
     * @param string $why What went wrong.
     * @param string $reference The failure's reference, when it has one.
     *
     * @return void
     */
    private function retryLater(array $canonicalIds, int $attempt, string $why, string $reference = ''): void {

        $willRetry = $attempt < self::MAX_ATTEMPTS && function_exists('as_schedule_single_action');

        PluginLog::write('error', sprintf(
            'Could not file %d product(s) under In store, try %d of %d: %s',
            count($canonicalIds),
            $attempt,
            self::MAX_ATTEMPTS,
            $why
        ), $reference);

        if ($willRetry) {
            as_schedule_single_action(time() + self::RETRY_SECONDS, self::HOOK, [$canonicalIds, $attempt + 1], Queue::GROUP);
        }
    }
}
