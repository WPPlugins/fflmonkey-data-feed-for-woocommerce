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

namespace Fflmonkey\Feed\Sync\InitialSync\Reconcile;

/**
 * What one drafting pass has done so far: the ids drafted, the failures, and the post id the next batch starts after.
 */
final class DraftingTally {

    /** @var list<int> */
    public $draftedIds = [];

    /** @var int */
    public $failed = 0;

    /** @var int */
    public $afterPost = 0;

    /**
     * How many products are drafted, or would be.
     *
     * @return int
     */
    public function draftedCount(): int {

        return count($this->draftedIds);
    }

    /**
     * Counts a product as drafted.
     *
     * @param int $canonicalId The product's canonical id.
     *
     * @return void
     */
    public function recordDrafted(int $canonicalId): void {

        $this->draftedIds[] = $canonicalId;
    }

    /**
     * Counts a product that could not be drafted.
     *
     * @return void
     */
    public function recordFailure(): void {

        $this->failed++;
    }

    /**
     * Moves the floor past a candidate, so the next batch starts after it.
     *
     * @param int $postId The candidate's post id.
     *
     * @return void
     */
    public function advancePast(int $postId): void {

        $this->afterPost = max($this->afterPost, $postId);
    }
}
