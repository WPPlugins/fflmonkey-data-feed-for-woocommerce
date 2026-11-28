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

namespace Fflmonkey\Feed\Catalog\FastLane;

// Table names are $wpdb's own; every value goes through prepare(); nothing writes.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Catalog\Visibility\HiddenMark;
use Fflmonkey\Feed\Catalog\Attributes\InStoreAttribute;

/**
 * What the store holds for a batch of canonical products, read once per event in two queries.
 */
final class CurrentState {

    /** Meta the fast lane owns: read before the write, rewritten after it. */
    public const MANAGED_META = [
        '_price',
        '_regular_price',
        '_sale_price',
        '_stock',
        '_stock_status',
        '_manage_stock',
        '_fflmonkey_price',
        '_fflmonkey_stock',
        '_fflmonkey_source',
        '_fflmonkey_cost_price',
        '_fflmonkey_map_price',
        '_fflmonkey_msrp_price',
        Supersession::META_LAST_EVENT_ID,
    ];

    /** Meta read only to tell whether a product moves into or out of In store: written with the filing, never here. */
    public const FILING_META = [InStoreAttribute::META];

    /** Meta read only to tell whether a product has lost its photos: never rewritten here. */
    public const PHOTO_META = ['_thumbnail_id', '_fflmonkey_primary_image_url'];

    /** Meta read to tell whether the product is a draft only because the licence stopped: added and removed by HiddenMarkWriter. */
    public const HIDDEN_META = [HiddenMark::META];

    /**
     * @readonly
     *
     * @var ProductLocator
     */
    private $locator;

    /**
     * Reads through the locator, which resolves canonical ids to posts.
     *
     * @param ProductLocator $locator The canonical id lookup.
     */
    public function __construct(ProductLocator $locator) {

        $this->locator = $locator;
    }

    /**
     * Reads each product's post and managed meta.
     *
     * @param list<int> $canonicalIds The products' canonical ids.
     *
     * @return array<int, ProductState> States keyed by canonical id, only for products this store has.
     */
    public function read(array $canonicalIds): array {

        $postIds = $this->locator->findManyByCanonicalId($canonicalIds);

        if ($postIds === []) {
            return [];
        }

        $byPost = $this->statesByPost(array_values($postIds));
        $states = [];

        foreach ($postIds as $canonicalId => $postId) {
            if (isset($byPost[$postId])) {
                $states[$canonicalId] = $byPost[$postId];
            }
        }

        return $states;
    }

    /**
     * One row per post and managed meta key, read by post id. No ORDER BY: the locator already picked the post.
     *
     * @param list<int> $postIds The posts.
     *
     * @return array<int, ProductState> States keyed by post id.
     */
    private function statesByPost(array $postIds): array {

        global $wpdb;

        $idPlaceholders   = implode(',', array_fill(0, count($postIds), '%d'));
        $metaKeys         = array_merge(self::MANAGED_META, self::PHOTO_META, self::FILING_META, self::HIDDEN_META);
        $metaPlaceholders = implode(',', array_fill(0, count($metaKeys), '%s'));

        $rows = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT p.ID          AS post_id,
                        p.post_type   AS post_type,
                        p.post_status AS post_status,
                        m.meta_id     AS meta_id,
                        m.meta_key    AS meta_key,
                        m.meta_value  AS meta_value
                   FROM {$wpdb->posts} p
                   LEFT JOIN {$wpdb->postmeta} m
                          ON m.post_id = p.ID AND m.meta_key IN ({$metaPlaceholders})
                  WHERE p.ID IN ({$idPlaceholders})",
                array_merge($metaKeys, $postIds)
            ),
            ARRAY_A
        );

        $byPost = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $postId = (int) $row['post_id'];

            if (!isset($byPost[$postId])) {
                $byPost[$postId] = new ProductState($postId, (string) $row['post_type'], (string) $row['post_status']);
            }

            $key = $row['meta_key'];

            if (!is_string($key) || $key === '') {
                continue;
            }

            $byPost[$postId]->addMetaRow($key, (int) $row['meta_id'], (string) ($row['meta_value'] ?? ''));
        }

        return $byPost;
    }
}
