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

use WC_Product;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\MappedProduct;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\Visibility\HiddenMark;
use Fflmonkey\Feed\Catalog\Writing\ProductImages;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;

/**
 * Puts back the photos a product lost, fifty per Action Scheduler action, and publishes one still drafted for want of them. Never touches its price or stock.
 */
final class PhotoRestore {

    public const HOOK = 'fflmonkey_feed_restore_photos';

    /** Products per action: the walk's page size. */
    private const CHUNK = 50;

    /** Tries before the next price event has to ask again. */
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
     * @var ProductImages
     */
    private $images;

    /**
     * Wires the action.
     *
     * @param BackendClient $client The catalog read API.
     * @param ProductMapper $mapper Turns a catalog payload into a product.
     * @param ProductLocator $locator Finds the posts.
     * @param ProductImages $images Attaches the photos.
     */
    public function __construct(BackendClient $client, ProductMapper $mapper, ProductLocator $locator, ProductImages $images) {

        $this->client  = $client;
        $this->mapper  = $mapper;
        $this->locator = $locator;
        $this->images  = $images;
    }

    /**
     * Queues these products' photos. Nothing without Action Scheduler.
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
     * Action Scheduler entry point: fetches the products still without photos and puts them back.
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

        $wanted = $this->stillWithoutPhotos($productIds);

        if ($wanted === []) {
            return;
        }

        $marks = array_map([$this, 'freshMark'], $wanted);

        try {
            $payloads = $this->client->fetchProductsByIds(array_keys($wanted));
        } catch (BackendException $exception) {
            $this->retryLater(array_keys($wanted), $attempt, $exception->getMessage(), $exception->reference());

            return;
        }

        $failed = [];

        foreach ($payloads as $payload) {
            $failed = array_merge($failed, $this->restore($payload, $wanted, $marks));
        }

        if ($failed !== []) {
            $this->retryLater($failed, $attempt, 'a photo could not be attached');
        }
    }

    /**
     * The posts of these products that still name a photo and show none.
     *
     * @param list<int> $productIds The canonical product ids.
     *
     * @return array<int, int> Post ids by canonical id.
     */
    private function stillWithoutPhotos(array $productIds): array {

        return array_filter($this->locator->findManyByCanonicalId(array_map('intval', $productIds)), static function (int $postId): bool {

            return (string) get_post_meta($postId, '_fflmonkey_primary_image_url', true) !== ''
                && (int) get_post_meta($postId, '_thumbnail_id', true) === 0;
        });
    }

    /**
     * Tries again later, a few times: a draft waiting for its photos may hear of no other event.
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
            'Could not restore the photos of %d product(s), try %d of %d: %s',
            count($canonicalIds),
            $attempt,
            self::MAX_ATTEMPTS,
            $why
        ), $reference);

        if ($willRetry) {
            as_schedule_single_action(time() + self::RETRY_SECONDS, self::HOOK, [$canonicalIds, $attempt + 1], Queue::GROUP);
        }
    }

    /**
     * Restores one product from its catalog row.
     *
     * @param array<string, mixed> $payload The catalog row.
     * @param array<int, int> $wanted Post ids by canonical id.
     * @param array<int, string> $marks Each product's high-water mark when it was asked for, by canonical id.
     *
     * @return list<int> The canonical id, when its photo could not be attached; empty otherwise.
     */
    private function restore(array $payload, array $wanted, array $marks): array {

        try {
            $mapped = $this->mapper->map($payload);
        } catch (InvalidPayloadException $exception) {
            PluginLog::write('error', sprintf('Unmappable payload skipped: %s', $exception->getMessage()));

            return [];
        }

        $postId = $wanted[$mapped->canonicalId] ?? null;

        if ($postId === null || !$mapped->isVisible()) {
            return [];
        }

        $this->attach($postId, $mapped);

        if ($mapped->images !== [] && (int) get_post_thumbnail_id($postId) === 0) {
            return [$mapped->canonicalId];
        }

        if ($this->isStillVisible($mapped->canonicalId, $postId, $marks[$mapped->canonicalId] ?? '')) {
            $this->publishIfDrafted($postId);
        }

        return [];
    }

    /**
     * Whether the row read earlier still holds: when a newer event has landed since, the catalog is asked again, as it may have hidden the product.
     *
     * @param int $canonicalId The product.
     * @param int $postId The product's post id.
     * @param string $mark Its high-water mark when it was asked for.
     *
     * @return bool True when it may go on sale.
     */
    private function isStillVisible(int $canonicalId, int $postId, string $mark): bool {

        if ($this->freshMark($postId) === $mark) {
            return true;
        }

        try {
            foreach ($this->client->fetchProductsByIds([$canonicalId]) as $payload) {
                return $this->mapper->map($payload)->isVisible();
            }
        } catch (BackendException | InvalidPayloadException $exception) {
            PluginLog::write('error', sprintf('Could not check product %d again before publishing it: %s', $canonicalId, $exception->getMessage()));
        }

        return false;
    }

    /**
     * The product's high-water mark as stored now, not as this request first read it.
     *
     * @param int $postId The product's post id.
     *
     * @return string The mark, empty when it has none.
     */
    private function freshMark(int $postId): string {

        wp_cache_delete($postId, 'post_meta');

        return (string) get_post_meta($postId, Supersession::META_LAST_EVENT_ID, true);
    }

    /**
     * Attaches the photos, or forgets the ones the catalog no longer has, so later events stop asking.
     *
     * @param int $postId The product's post id.
     * @param MappedProduct $mapped The product.
     *
     * @return void
     */
    private function attach(int $postId, MappedProduct $mapped): void {

        if ($mapped->images === []) {
            update_post_meta($postId, '_fflmonkey_primary_image_url', '');
            update_post_meta($postId, '_fflmonkey_gallery_image_urls', []);

            return;
        }

        $this->images->apply($postId, $mapped);
    }

    /**
     * Puts on sale a product the fast lane kept drafted until its photos were back; while the licence is stopped, marks it for the restore instead.
     *
     * @param int $postId The product's post id.
     *
     * @return void
     */
    private function publishIfDrafted(int $postId): void {

        if (get_post_status($postId) !== 'draft') {
            return;
        }

        if ((new LicenseState())->isStopped()) {
            wp_remove_object_terms($postId, ['exclude-from-catalog', 'exclude-from-search'], 'product_visibility');
            add_post_meta($postId, HiddenMark::META, gmdate('c'), true);

            return;
        }

        $product = wc_get_product($postId);

        if (!$product instanceof WC_Product) {
            return;
        }

        $product->set_status('publish');
        $product->set_catalog_visibility('visible');
        $product->save();
    }
}
