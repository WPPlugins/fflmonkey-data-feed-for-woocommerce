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

namespace Fflmonkey\Feed\Catalog\ImageLock;

// Table names are $wpdb's own; what is concatenated in a loop is placeholders, every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\Writing\ProductImages;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;

/**
 * Fetches products' photographs and their addresses again from the catalog; a locked attachment goes only once no product shows it.
 */
final class SafetyNet {

    /** @var BackendClient */
    private $client;

    /** @var ProductMapper */
    private $mapper;

    /** @var ProductLocator */
    private $locator;

    /** @var ProductImages */
    private $images;

    /**
     * Wires the catalog, the mapper, the locator and the image writer.
     *
     * @param BackendClient $client The catalog read API.
     * @param ProductMapper $mapper Maps a catalog row.
     * @param ProductLocator $locator Finds the store's product.
     * @param ProductImages $images Writes a product's photographs, removing the attachments it no longer shows.
     */
    public function __construct(BackendClient $client, ProductMapper $mapper, ProductLocator $locator, ProductImages $images) {

        $this->client  = $client;
        $this->mapper  = $mapper;
        $this->locator = $locator;
        $this->images  = $images;
    }

    /**
     * Refetches the next products that show a locked attachment.
     *
     * @param int $afterPostId The last product a previous batch took.
     * @param int $limit At most this many products.
     *
     * @return array{last_post_id:int,products:int,done:bool} Where it got to.
     *
     * @throws BackendException When the catalog cannot be read now.
     */
    public function run(int $afterPostId, int $limit): array {

        $products = $this->lockedProducts($afterPostId, $limit);

        if ($products === []) {
            return ['last_post_id' => $afterPostId, 'products' => 0, 'done' => true];
        }

        $this->write(array_flip($products));

        return ['last_post_id' => max(array_keys($products)), 'products' => count($products), 'done' => false];
    }

    /**
     * Refetches the photographs of products by their catalog ids.
     *
     * @param list<int> $canonicalIds The catalog ids.
     *
     * @return void
     *
     * @throws BackendException When the catalog cannot be read now.
     */
    public function refetch(array $canonicalIds): void {

        $this->write($this->locator->findManyByCanonicalId($canonicalIds));
    }

    /**
     * Fetches and writes the photographs of products, and their addresses in the product's meta.
     *
     * @param array<int,int> $postIds Catalog id to post id.
     *
     * @return void
     *
     * @throws BackendException When the catalog cannot be read now.
     */
    private function write(array $postIds): void {

        if ($postIds === []) {
            return;
        }

        $payloads = $this->client->fetchProductsByIds(array_keys($postIds));
        $this->images->primeLookups($payloads);

        foreach ($payloads as $payload) {
            try {
                $mapped = $this->mapper->map($payload);
            } catch (InvalidPayloadException $exception) {
                continue;
            }

            if (!isset($postIds[$mapped->canonicalId])) {
                continue;
            }

            $postId  = $postIds[$mapped->canonicalId];
            $primary = $mapped->primaryImage();
            $this->images->apply($postId, $mapped);
            update_post_meta($postId, AttachmentLock::PRODUCT_META_KEYS[0], $primary['url'] ?? '');
            update_post_meta($postId, AttachmentLock::PRODUCT_META_KEYS[1], array_column($mapped->galleryImages(), 'url'));
            delete_post_meta($postId, AttachmentLock::BUNDLE_META);
        }

        $this->images->forgetPrimedLookups();
    }

    /**
     * The next products that are locked themselves or show a locked attachment as their photograph or one made for them.
     *
     * @param int $afterPostId Products after this one.
     * @param int $limit At most this many.
     *
     * @return array<int,int> Post id to catalog id.
     */
    private function lockedProducts(int $afterPostId, int $limit): array {

        global $wpdb;

        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT c.post_id, c.meta_value AS canonical_id
               FROM {$wpdb->postmeta} c
              INNER JOIN (
                    SELECT post_id AS product_id FROM {$wpdb->postmeta} WHERE meta_key = %s AND post_id > %d
                    UNION
                    SELECT t.post_id FROM {$wpdb->postmeta} t
                     INNER JOIN {$wpdb->postmeta} l ON l.post_id = t.meta_value AND l.meta_key = %s
                     WHERE t.meta_key = '_thumbnail_id' AND t.post_id > %d
                    UNION
                    SELECT a.post_parent FROM {$wpdb->posts} a
                     INNER JOIN {$wpdb->postmeta} l ON l.post_id = a.ID AND l.meta_key = %s
                     WHERE a.post_type = 'attachment' AND a.post_parent > %d
                 ) locked ON locked.product_id = c.post_id
              WHERE c.meta_key = %s
              ORDER BY c.post_id ASC
              LIMIT %d",
            AttachmentLock::BUNDLE_META,
            $afterPostId,
            AttachmentLock::BUNDLE_META,
            $afterPostId,
            AttachmentLock::BUNDLE_META,
            $afterPostId,
            ProductLocator::META_CANONICAL_ID,
            $limit
        ), ARRAY_A);

        $products = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $products[(int) $row['post_id']] = (int) $row['canonical_id'];
        }

        return $products;
    }
}
