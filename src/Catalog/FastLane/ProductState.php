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

/**
 * What the store holds for one product before the fast lane writes it: the post and its managed meta.
 */
final class ProductState {

    /**
     * @readonly
     *
     * @var int
     */
    public $postId;

    /**
     * @readonly
     *
     * @var string
     */
    public $postType;

    /**
     * @readonly
     *
     * @var string
     */
    public $postStatus;

    /**
     * The value `get_post_meta()` would read: the row with the lowest meta_id per key.
     *
     * @var array<string, string>
     */
    public $meta = [];

    /**
     * Every meta_id per key, since WordPress permits several rows per key.
     *
     * @var array<string, list<int>>
     */
    public $metaIds = [];

    /**
     * Starts a product's state from its post row.
     *
     * @param int $postId The post's id.
     * @param string $postType `product` or `product_variation`.
     * @param string $postStatus The post's status.
     */
    public function __construct(int $postId, string $postType, string $postStatus) {

        $this->postId     = $postId;
        $this->postType   = $postType;
        $this->postStatus = $postStatus;
    }

    /**
     * Whether the catalog has a photo for this product and the post no longer shows it, as after a teardown.
     *
     * @return bool True for a product post naming a photo with no featured image.
     */
    public function hasLostItsPhotos(): bool {

        return $this->postType === 'product'
            && (string) $this->metaValue('_fflmonkey_primary_image_url') !== ''
            && (int) $this->metaValue('_thumbnail_id') === 0;
    }

    /**
     * Records one meta row, keeping the lowest meta_id's value as the one WordPress reads.
     *
     * @param string $key The meta key.
     * @param int $metaId The row's id.
     * @param string $value The row's value.
     *
     * @return void
     */
    public function addMetaRow(string $key, int $metaId, string $value): void {

        if (!array_key_exists($key, $this->meta) || $metaId < min($this->metaIds[$key])) {
            $this->meta[$key] = $value;
        }

        $this->metaIds[$key][] = $metaId;
    }

    /**
     * The stored value of a meta key.
     *
     * @param string $key The meta key.
     *
     * @return string|null The value, or null when the product has no row for it.
     */
    public function metaValue(string $key): ?string {

        return $this->meta[$key] ?? null;
    }

    /**
     * Whether the product has a row for a meta key.
     *
     * @param string $key The meta key.
     *
     * @return bool
     */
    public function hasMeta(string $key): bool {

        return array_key_exists($key, $this->meta);
    }
}
