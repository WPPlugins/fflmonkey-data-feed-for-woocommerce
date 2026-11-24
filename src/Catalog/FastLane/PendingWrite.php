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
use Fflmonkey\Feed\Catalog\Visibility\HiddenMark;
use Fflmonkey\Feed\Catalog\Attributes\InStoreAttribute;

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
     * @readonly
     *
     * @var bool
     */
    private $staysDrafted;

    /**
     * @readonly
     *
     * @var bool
     */
    private $keepsStatus;

    /**
     * @readonly
     *
     * @var bool
     */
    private $isHeldByStop;

    /**
     * Pairs a projection with the product's current state.
     *
     * @param PriceProjection $projection What the backend says the product is now.
     * @param ProductState $state What the store holds.
     * @param bool $staysDrafted Whether a draft must stay one until its photos are restored.
     * @param bool $keepsStatus Whether the post keeps the status it has, because the merchant removed the catalogue: a draft stays off sale, and one they put back stays up, out of stock while hidden.
     * @param bool $isHeldByStop Whether the licence is stopped: nothing goes on sale, and a draft that would is marked for the restore.
     */
    public function __construct(PriceProjection $projection, ProductState $state, bool $staysDrafted = false, bool $keepsStatus = false, bool $isHeldByStop = false) {

        $this->projection   = $projection;
        $this->state        = $state;
        $this->staysDrafted = $staysDrafted;
        $this->keepsStatus  = $keepsStatus;
        $this->isHeldByStop = $isHeldByStop;
    }

    /**
     * The status this write moves the post to: a post the removal holds keeps its own, a draft held back stays one, and nothing goes on sale while the licence is stopped.
     *
     * @return string `publish` or `draft`.
     */
    public function targetPostStatus(): string {

        if ($this->keepsStatus) {
            return $this->state->postStatus;
        }

        $wanted = $this->wantedPostStatus();

        if ($this->isHeldByStop && $wanted === 'publish') {
            return $this->state->postStatus;
        }

        return $wanted;
    }

    /**
     * Whether this write marks the product as hidden by the stop: a draft the event would put on sale while the licence is stopped.
     *
     * @return bool True when it does.
     */
    public function addsHiddenMark(): bool {

        return $this->isHeldByStop
            && !$this->keepsStatus
            && $this->state->postType === 'product'
            && $this->state->postStatus === 'draft'
            && $this->wantedPostStatus() === 'publish'
            && !$this->state->hasMeta(HiddenMark::META);
    }

    /**
     * Whether this write takes the hidden mark away: the event hides the product, or puts it on sale itself.
     *
     * @return bool True when it does. Every hidden row does, marked or not when it was read, in case a hide marked it since.
     */
    public function dropsHiddenMark(): bool {

        if (!$this->projection->isVisible) {
            return true;
        }

        return $this->state->hasMeta(HiddenMark::META) && $this->targetPostStatus() === 'publish';
    }

    /**
     * Whether this write drafts the post if it is on sale now, whatever was read: a hidden row the merchant's removal does not hold.
     *
     * @return bool True when it does.
     */
    public function draftsIfOnSale(): bool {

        return !$this->keepsStatus && !$this->projection->isVisible;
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
     * Whether the product moves into or out of In store.
     *
     * @return bool False when the event does not state the count.
     */
    public function inStoreChanges(): bool {

        return self::filingDisagrees($this->projection, $this->state);
    }

    /**
     * Whether the count a projection states and the count the product's In store filing was written from, absent as 0, fall on either side of zero.
     *
     * @param PriceProjection $projection What the backend says the product is now.
     * @param ProductState $state What the store holds.
     *
     * @return bool False when the projection does not state the count.
     */
    public static function filingDisagrees(PriceProjection $projection, ProductState $state): bool {

        $next = $projection->inHouseStock;

        if ($next === null) {
            return false;
        }

        $filed = (int) ($state->metaValue(InStoreAttribute::META) ?? '0');

        return InStoreAttribute::isInStore($filed) !== InStoreAttribute::isInStore($next);
    }

    /**
     * Whether the post status differs from what is stored.
     *
     * @return bool
     */
    public function postStatusChanges(): bool {

        return $this->state->postStatus !== $this->targetPostStatus();
    }

    /**
     * The status the event alone asks for: the projection's, except that a draft waiting for its photos stays one.
     *
     * @return string `publish` or `draft`.
     */
    private function wantedPostStatus(): string {

        return $this->staysDrafted && $this->state->postStatus === 'draft' ? 'draft' : $this->projection->postStatus();
    }
}
