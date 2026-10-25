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

use Fflmonkey\Feed\Catalog\PriceProjection;

/**
 * One product the fast lane is about to write: the projection, and what the store holds now.
 */
final class PendingWrite {

    /**
     * @readonly
     *
     * @var PriceProjection
     */
    public $projection;

    /**
     * @readonly
     *
     * @var ProductState
     */
    public $state;

    /**
     * Pairs a projection with the product's current state.
     *
     * @param PriceProjection $projection What the backend says the product is now.
     * @param ProductState $state What the store holds.
     */
    public function __construct(PriceProjection $projection, ProductState $state) {

        $this->projection = $projection;
        $this->state      = $state;
    }

    /**
     * The post's id.
     *
     * @return int
     */
    public function postId(): int {

        return $this->state->postId;
    }

    /**
     * Whether the stock quantity differs from what is stored.
     *
     * @return bool
     */
    public function quantityChanges(): bool {

        return $this->state->metaValue('_stock') !== (string) $this->projection->stock;
    }

    /**
     * Whether the stock status differs from what is stored.
     *
     * @return bool
     */
    public function stockStatusChanges(): bool {

        return $this->state->metaValue('_stock_status') !== $this->projection->stockStatus();
    }

    /**
     * Whether the post status differs from what is stored.
     *
     * @return bool
     */
    public function postStatusChanges(): bool {

        return $this->state->postStatus !== $this->projection->postStatus();
    }
}
