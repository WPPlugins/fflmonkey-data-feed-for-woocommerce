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

use WC_Product;
use WC_Product_Simple;
use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Catalog\Writing\ProductLock;
use Fflmonkey\Feed\Catalog\Visibility\HiddenMark;
use Fflmonkey\Feed\Catalog\Writing\ProductFields;
use Fflmonkey\Feed\Catalog\Writing\ProductImages;
use Fflmonkey\Feed\Catalog\Writing\CategoryFiling;
use Fflmonkey\Feed\Catalog\Writing\KsesSuspension;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;

/**
 * The slow lane: MappedProduct to WC_Product to save(), under a per-product lock.
 */
final class ProductWriter {

    /**
     * @readonly
     *
     * @var ProductLocator
     */
    private $locator;

    /**
     * @readonly
     *
     * @var Supersession
     */
    private $supersession;

    /**
     * @readonly
     *
     * @var ProductLock
     */
    private $lock;

    /**
     * @readonly
     *
     * @var ProductFields
     */
    private $fields;

    /**
     * @readonly
     *
     * @var KsesSuspension
     */
    private $kses;

    /**
     * @readonly
     *
     * @var CategoryFiling
     */
    private $filing;

    /**
     * @readonly
     *
     * @var ProductImages
     */
    private $images;

    /**
     * Wires the writer.
     *
     * @param ProductLocator|null $locator Finds the post for a canonical id; made when null.
     * @param Supersession|null $supersession Keeps the per-product high-water mark; made when null.
     * @param RemoteImageAttachments|null $images Finds or creates the CDN attachments; made on demand when null.
     * @param CategorySynchronizer|null $categories Resolves a category path to term ids; made on demand when null.
     */
    public function __construct(
        ?ProductLocator $locator = null,
        ?Supersession $supersession = null,
        ?RemoteImageAttachments $images = null,
        ?CategorySynchronizer $categories = null
    ) {

        $this->locator      = $locator ?? new ProductLocator();
        $this->supersession = $supersession ?? new Supersession();
        $this->lock         = new ProductLock();
        $this->fields       = new ProductFields();
        $this->kses         = new KsesSuspension();
        $this->filing       = new CategoryFiling($categories);
        $this->images       = new ProductImages($images);
    }

    /**
     * Asks once about every photograph a batch of catalog rows names, for the writes that follow.
     *
     * @param list<array<string,mixed>> $payloads The catalog rows.
     *
     * @return void
     */
    public function primeImageLookups(array $payloads): void {

        $this->images->primeLookups($payloads);
    }

    /**
     * Ends the batch: from here every image lookup asks the database again.
     *
     * @return void
     */
    public function forgetImageLookups(): void {

        $this->images->forgetPrimedLookups();
    }

    /**
     * Creates or updates the WooCommerce product for a mapped canonical product.
     *
     * @param MappedProduct $mapped The product, every field decided.
     * @param string|null $cursor Outbox cursor of the event that caused this write; null advances no mark.
     *
     * @return int WordPress post id; 0 when the merchant removed the catalogue and the store has no post for it.
     */
    public function write(MappedProduct $mapped, ?string $cursor = null): int {

        $lock = $this->lock->acquire($mapped->canonicalId);

        try {
            return $this->writeLocked($mapped, $cursor);
        } finally {
            $this->lock->release($lock);
        }
    }

    /**
     * Moves an existing product to where its categories go now, without saving it.
     *
     * @param int $postId The product's post id.
     * @param int $canonicalId The canonical id the post carried when it was paged.
     * @param list<string> $categoryPath Cumulative dot-namespaced slugs, root first.
     *
     * @return bool True when the product's terms changed.
     */
    public function refileCategories(int $postId, int $canonicalId, array $categoryPath): bool {

        $lock = $this->lock->acquire($canonicalId);

        try {
            return $this->filing->refile($postId, $canonicalId, $categoryPath);
        } finally {
            $this->lock->release($lock);
        }
    }

    /**
     * Writes an existing product's attributes again, under the filter list kept now, with the shop's own count they were filed from, and saves it when either changed.
     *
     * @param int $postId The product's post id.
     * @param int $canonicalId The canonical id the post carried when it was paged.
     * @param list<array{name: string, slug: string, options: list<string>}> $attributes The mapped attributes.
     * @param int|null $inHouseStock The shop's own count the catalog states, or null when it does not.
     *
     * @return bool True when the product was saved; false when the post is gone, trashed, now carries another id, or already has these attributes and that count.
     */
    public function rewriteAttributes(int $postId, int $canonicalId, array $attributes, ?int $inHouseStock = null): bool {

        $lock = $this->lock->acquire($canonicalId);

        try {
            $product = wc_get_product($postId);

            if (!$product instanceof WC_Product || $product->get_status() === 'trash') {
                return false;
            }

            if ((string) $product->get_meta(ProductLocator::META_CANONICAL_ID) !== (string) $canonicalId) {
                return false;
            }

            $isFilingChanged = $this->fields->replaceAttributes($product, $attributes);
            $isCountRecorded = $this->fields->recordInHouseStock($product, $inHouseStock, $isFilingChanged);

            if (!$isFilingChanged && !$isCountRecorded) {
                return false;
            }

            $this->save($product);

            return true;
        } finally {
            $this->lock->release($lock);
        }
    }

    /**
     * The write itself: find or create, apply, save, remember, file, attach, then advance the mark.
     *
     * @param MappedProduct $mapped The product, every field decided.
     * @param string|null $cursor Outbox cursor of the event that caused this write.
     *
     * @return int WordPress post id.
     */
    private function writeLocked(MappedProduct $mapped, ?string $cursor): int {

        $postId = $this->locator->findByCanonicalId($mapped->canonicalId);

        if ($this->isHeldByRemoval($postId)) {
            if ($postId !== null && $cursor !== null) {
                $this->supersession->advance($postId, $cursor);
            }

            return $postId ?? 0;
        }

        $product = $this->findOrCreate($mapped->canonicalId);

        $this->fields->apply($product, $mapped);

        if ((new CatalogueRemoval())->isMarked()) {
            // Only a product the merchant put back reaches here: it stays up, with no stock and no price while the row is hidden.
            $product->set_status('publish');
            $product->set_catalog_visibility('visible');

            if (!$mapped->isVisible()) {
                $product->set_stock_quantity(0);
                $product->set_regular_price('');
                $product->set_price('');
            }
        }

        $savedId = $this->save($product);

        HiddenMark::releaseAfterWrite($savedId);
        $this->locator->remember([$mapped->canonicalId => $savedId]);

        $this->filing->file($savedId, $mapped->categoryPath);
        $this->images->apply($savedId, $mapped);

        if ($cursor !== null) {
            $this->supersession->advance($savedId, $cursor);
        }

        return $savedId;
    }

    /**
     * Whether the merchant's removal keeps this product off sale: anything but a post the merchant has on sale.
     *
     * @param int|null $postId The product's post, or null when the store has none.
     *
     * @return bool True when the write must not happen.
     */
    private function isHeldByRemoval(?int $postId): bool {

        if (!(new CatalogueRemoval())->isMarked()) {
            return false;
        }

        return $postId === null || get_post_status($postId) !== 'publish';
    }

    /**
     * The product carrying this canonical id, or a new simple product.
     *
     * @param int $canonicalId The product's canonical id.
     *
     * @return WC_Product The product to write onto.
     */
    private function findOrCreate(int $canonicalId): WC_Product {

        $postId  = $this->locator->findByCanonicalId($canonicalId);
        $product = $postId !== null ? wc_get_product($postId) : null;

        if ($product instanceof WC_Product) {
            return $product;
        }

        return new WC_Product_Simple();
    }

    /**
     * Saves the product with WordPress's kses filtering off.
     *
     * @param WC_Product $product The product, every field applied.
     *
     * @return int WordPress post id.
     */
    private function save(WC_Product $product): int {

        $this->kses->suspend();

        try {
            return $product->save();
        } finally {
            $this->kses->restore();
        }
    }
}
