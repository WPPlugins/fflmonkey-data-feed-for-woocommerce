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

/**
 * What a fast-lane batch did, per canonical product id: applied, stale, unknown or malformed; which of the applied lost their photos, and which moved into or out of In store.
 */
final class FastLaneResult {

    /** @var list<int> Written. */
    public $applied = [];

    /** @var list<int> Refused at apply time: a newer cursor is already recorded. */
    public $stale = [];

    /** @var list<int> No local product carries this canonical id. */
    public $unknown = [];

    /** @var list<int> The payload row was unusable; the rest of the batch still applied. */
    public $malformed = [];

    /** @var list<int> Also in applied, but the post has lost its photos: they are restored apart. */
    public $withoutPhotos = [];

    /** @var list<int> Also in applied or stale, and the shop's own stock and the product's In store filing disagree: the filing is written apart. */
    public $inStoreChanged = [];

    /**
     * How many products the batch decided on.
     *
     * @return int The count across every outcome.
     */
    public function total(): int {

        return count($this->applied) + count($this->stale)
            + count($this->unknown) + count($this->malformed);
    }

    /**
     * Adds another batch's outcomes to this one.
     *
     * @param self $other The other batch's result.
     *
     * @return void
     */
    public function merge(self $other): void {

        $this->applied   = array_merge($this->applied, $other->applied);
        $this->stale     = array_merge($this->stale, $other->stale);
        $this->unknown   = array_merge($this->unknown, $other->unknown);
        $this->malformed = array_merge($this->malformed, $other->malformed);

        $this->withoutPhotos  = array_merge($this->withoutPhotos, $other->withoutPhotos);
        $this->inStoreChanged = array_merge($this->inStoreChanged, $other->inStoreChanged);
    }

    /**
     * The counts as one line for the log.
     *
     * @return string "N applied, N stale, N unknown, N malformed", how many lost their photos when any did, and how many moved into or out of In store when any did.
     */
    public function summary(): string {

        $summary = sprintf(
            '%d applied, %d stale, %d unknown, %d malformed',
            count($this->applied),
            count($this->stale),
            count($this->unknown),
            count($this->malformed)
        );

        if ($this->withoutPhotos !== []) {
            $summary = sprintf('%s, %d without photos', $summary, count($this->withoutPhotos));
        }

        return $this->inStoreChanged === [] ? $summary : sprintf('%s, %d in store changed', $summary, count($this->inStoreChanged));
    }
}
