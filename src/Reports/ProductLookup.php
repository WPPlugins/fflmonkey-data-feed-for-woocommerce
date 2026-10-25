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

namespace Fflmonkey\Feed\Reports;

use WP_Term;

/**
 * Whether a sold product is ours, what it costs, and which department it sits in, read once per product.
 */
final class ProductLookup {

    /** @var array<int, array{isFeedProduct: bool, cost: ?float, department: string}> */
    private $productsById = [];

    /**
     * Describes a sold product, reading it once per report.
     *
     * @param int $productId The product, or a variation's parent.
     *
     * @return array{isFeedProduct: bool, cost: ?float, department: string} Whether it is ours, its cost and its department.
     */
    public function describe(int $productId): array {

        if (!isset($this->productsById[$productId])) {
            $this->productsById[$productId] = $this->read($productId);
        }

        return $this->productsById[$productId];
    }

    /**
     * Reads a product's facts from WordPress.
     *
     * @param int $productId The product.
     *
     * @return array{isFeedProduct: bool, cost: ?float, department: string} Whether it is ours, its cost and its department.
     */
    private function read(int $productId): array {

        $uncategorized = __('Uncategorized', 'fflmonkey-data-feed-for-woocommerce');

        if (!$this->isFeedProduct($productId)) {
            return ['isFeedProduct' => false, 'cost' => null, 'department' => $uncategorized];
        }

        return [
            'isFeedProduct' => true,
            'cost'          => $this->costOf($productId),
            'department'    => $this->departmentOf($productId) ?? $uncategorized,
        ];
    }

    /**
     * Tells whether this plugin created the product.
     *
     * @param int $productId The product.
     *
     * @return bool True when the product carries a canonical id.
     */
    private function isFeedProduct(int $productId): bool {

        return $productId > 0 && (string) get_post_meta($productId, '_fflmonkey_canonical_id', true) !== '';
    }

    /**
     * Reads the product's cost today, which is all the store records.
     *
     * @param int $productId The product.
     *
     * @return float|null The cost, or null when none is on file.
     */
    private function costOf(int $productId): ?float {

        $storedCost = get_post_meta($productId, '_fflmonkey_cost_price', true);

        if (!is_numeric($storedCost) || (float) $storedCost <= 0) {
            return null;
        }

        return (float) $storedCost;
    }

    /**
     * Finds the top of the product's category tree in this store.
     *
     * @param int $productId The product.
     *
     * @return string|null The department's name, or null when the product has no category.
     */
    private function departmentOf(int $productId): ?string {

        $terms = get_the_terms($productId, 'product_cat');

        if (!is_array($terms) || $terms === []) {
            return null;
        }

        $term        = $terms[0];
        $ancestorIds = get_ancestors($term->term_id, 'product_cat', 'taxonomy');
        $rootId      = $ancestorIds === [] ? $term->term_id : (int) end($ancestorIds);
        $root        = get_term($rootId, 'product_cat');

        if (!$root instanceof WP_Term) {
            return null;
        }

        return html_entity_decode($root->name, ENT_QUOTES);
    }
}
