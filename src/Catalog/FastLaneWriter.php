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

namespace Fflmonkey\Feed\Catalog;

use Fflmonkey\Feed\Support\Cursor;
use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Support\Transaction;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\FastLane\MetaWriter;
use Fflmonkey\Feed\Catalog\FastLane\StockHooks;
use Fflmonkey\Feed\Catalog\FastLane\CurrentState;
use Fflmonkey\Feed\Catalog\FastLane\LookupWriter;
use Fflmonkey\Feed\Catalog\FastLane\PendingWrite;
use Fflmonkey\Feed\Catalog\FastLane\ProductState;
use Fflmonkey\Feed\Catalog\FastLane\StatusWriter;
use Fflmonkey\Feed\Catalog\FastLane\VisibilityTerms;
use Fflmonkey\Feed\Catalog\FastLane\HiddenMarkWriter;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;
use Fflmonkey\Feed\Catalog\FastLane\CacheInvalidation;
use Fflmonkey\Feed\Catalog\FastLane\AttributeLookupWriter;

/**
 * The fast lane: price, stock and visibility written straight to the tables, with no save hook.
 */
final class FastLaneWriter {

    public const LOOKUP_TABLE = LookupWriter::TABLE;

    /** Products per transaction: short row locks, amortised per-statement costs. */
    private const TRANSACTION_SIZE = 100;

    /**
     * @readonly
     *
     * @var CurrentState
     */
    private $currentState;

    /**
     * @readonly
     *
     * @var MetaWriter
     */
    private $metaWriter;

    /**
     * @readonly
     *
     * @var LookupWriter
     */
    private $lookupWriter;

    /**
     * @readonly
     *
     * @var AttributeLookupWriter
     */
    private $attributeLookupWriter;

    /**
     * @readonly
     *
     * @var StatusWriter
     */
    private $statusWriter;

    /**
     * @readonly
     *
     * @var VisibilityTerms
     */
    private $visibilityTerms;

    /**
     * @readonly
     *
     * @var CacheInvalidation
     */
    private $caches;

    /**
     * @readonly
     *
     * @var StockHooks
     */
    private $stockHooks;

    /**
     * @readonly
     *
     * @var HiddenMarkWriter
     */
    private $hiddenMarks;

    /**
     * Wires the lane's pieces.
     *
     * @param ProductLocator|null $locator The canonical id lookup, or the default one.
     */
    public function __construct(?ProductLocator $locator = null) {

        $this->currentState          = new CurrentState($locator ?? new ProductLocator());
        $this->metaWriter            = new MetaWriter();
        $this->lookupWriter          = new LookupWriter();
        $this->attributeLookupWriter = new AttributeLookupWriter();
        $this->statusWriter          = new StatusWriter();
        $this->visibilityTerms       = new VisibilityTerms();
        $this->caches                = new CacheInvalidation();
        $this->stockHooks            = new StockHooks();
        $this->hiddenMarks           = new HiddenMarkWriter();
    }

    /**
     * Applies every projection in one event: one state read, then short transactions, then caches and hooks.
     *
     * @param list<PriceProjection> $projections The event's inline projections.
     * @param string $cursor The event's outbox cursor.
     *
     * @return FastLaneResult What happened to each product.
     */
    public function write(array $projections, string $cursor): FastLaneResult {

        $result = new FastLaneResult();

        if ($projections === []) {
            return $result;
        }

        $pending = $this->pendingWrites($projections, $cursor, $result);

        if ($pending === []) {
            return $result;
        }

        $wasDeferring = wp_defer_term_counting();
        wp_defer_term_counting(true);

        try {
            foreach (array_chunk($pending, self::TRANSACTION_SIZE) as $batch) {
                $this->writeBatch($batch, $cursor);
                $this->settleBatch($batch, $result);
            }
        } finally {
            wp_defer_term_counting($wasDeferring);
        }

        $this->caches->storeWide();

        return $result;
    }

    /**
     * Pairs each projection with the product's state, setting aside the unknown and the stale.
     *
     * @param list<PriceProjection> $projections The event's projections.
     * @param string $cursor The event's outbox cursor.
     * @param FastLaneResult $result Where the unknown and the stale are recorded.
     *
     * @return list<PendingWrite> The products to write.
     */
    private function pendingWrites(array $projections, string $cursor, FastLaneResult $result): array {

        $isRemoved    = (new CatalogueRemoval())->isMarked();
        $isHeldByStop = (new LicenseState())->isStopped();
        $states       = $this->currentState->read(array_map(static function (PriceProjection $projection): int {

            return $projection->productId;
        }, $projections));
        $pending = [];

        foreach ($projections as $projection) {
            $state = $states[$projection->productId] ?? null;

            if ($state === null) {
                $result->unknown[] = $projection->productId;

                continue;
            }

            if ($this->isStale($cursor, $state->metaValue(Supersession::META_LAST_EVENT_ID))) {
                $result->stale[] = $projection->productId;

                if (PendingWrite::filingDisagrees($projection, $state)) {
                    $result->inStoreChanged[] = $projection->productId;
                }

                continue;
            }

            $isWithoutPhotos = !$isRemoved && $this->needsPhotosBack($projection, $state);

            if ($isWithoutPhotos) {
                $result->withoutPhotos[] = $projection->productId;
            }

            $pending[] = new PendingWrite($projection, $state, $isWithoutPhotos, $isRemoved, $isHeldByStop);
        }

        return $pending;
    }

    /**
     * Whether a product on sale would show no photo: the lane cannot attach one, so they are restored apart. A store that filters attachments is left alone.
     *
     * @param PriceProjection $projection What the backend says the product is now.
     * @param ProductState $state What the store holds.
     *
     * @return bool True when the product's photos need restoring.
     */
    private function needsPhotosBack(PriceProjection $projection, ProductState $state): bool {

        return $projection->isVisible
            && $state->hasLostItsPhotos()
            && !has_filter('fflmonkey_feed_attach_images');
    }

    /**
     * Whether a newer cursor is already recorded on the product. Checked here, right before the write, per product.
     *
     * @param string $cursor The event's outbox cursor.
     * @param string|null $lastApplied The product's high-water mark.
     *
     * @return bool
     */
    private function isStale(string $cursor, ?string $lastApplied): bool {

        return Cursor::isStale($cursor, $lastApplied === '' ? null : $lastApplied);
    }

    /**
     * One transaction: postmeta, both lookup tables, post statuses and the hidden marks land together or not at all.
     *
     * @param list<PendingWrite> $batch The products.
     * @param string $cursor The event's outbox cursor.
     *
     * @return void
     */
    private function writeBatch(array $batch, string $cursor): void {

        Transaction::run(function () use ($batch, $cursor): void {

            $this->metaWriter->write($batch, $cursor);
            $this->lookupWriter->write($batch);
            $this->attributeLookupWriter->write($batch);
            $this->statusWriter->write($batch);
            $this->hiddenMarks->write($batch);
        });
    }

    /**
     * After the commit: transients, visibility terms, caches and hooks, which may read or write on other connections.
     *
     * @param list<PendingWrite> $batch The products just written.
     * @param FastLaneResult $result Where each product is recorded as applied.
     *
     * @return void
     */
    private function settleBatch(array $batch, FastLaneResult $result): void {

        $this->caches->productTransients(array_map(static function (PendingWrite $write): int {

            return $write->postId();
        }, $batch));

        foreach ($batch as $write) {
            $this->visibilityTerms->sync($write);
            $this->caches->forProduct($write->postId());
            $this->stockHooks->fire($write);

            $result->applied[] = $write->projection->productId;

            if ($write->inStoreChanges()) {
                $result->inStoreChanged[] = $write->projection->productId;
            }
        }
    }
}
