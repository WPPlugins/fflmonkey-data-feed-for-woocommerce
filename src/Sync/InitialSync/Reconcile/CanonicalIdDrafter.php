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

use WC_Product;
use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * Drafts departed products found by canonical id. Draft, never delete.
 */
final class CanonicalIdDrafter {

    /**
     * @readonly
     *
     * @var ProductLocator
     */
    private $locator;

    /**
     * Pairs the drafter with the lookup.
     *
     * @param ProductLocator $locator Canonical id to post id.
     */
    public function __construct(ProductLocator $locator) {

        $this->locator = $locator;
    }

    /**
     * Drafts every product the ids resolve to; an id with no post is skipped, a post WooCommerce cannot load counts as failed.
     *
     * @param list<int> $canonicalIds The departed ids.
     *
     * @return array{drafted:int,failed:int}
     */
    public function draft(array $canonicalIds): array {

        $drafted = 0;
        $failed  = 0;

        foreach ($canonicalIds as $canonicalId) {
            $postId = $this->locator->findByCanonicalId($canonicalId);

            if ($postId === null) {
                continue;
            }

            $product = function_exists('wc_get_product') ? wc_get_product($postId) : null;

            if (!$product instanceof WC_Product) {
                $failed++;

                continue;
            }

            $product->set_status('draft');
            $product->save();
            $drafted++;
        }

        return [
            'drafted' => $drafted,
            'failed'  => $failed,
        ];
    }
}
