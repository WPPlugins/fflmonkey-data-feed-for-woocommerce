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

namespace Fflmonkey\Feed\Catalog\Writing;

use WP_Post;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * Files a product under the terms its category path resolves to, in either category mode.
 */
final class CategoryFiling {

    /**
     * @readonly
     *
     * @var CategorySynchronizer|null
     */
    private $categories;

    /**
     * Wires the term resolver.
     *
     * @param CategorySynchronizer|null $categories Resolves a path to term ids; made on demand when null.
     */
    public function __construct(?CategorySynchronizer $categories = null) {

        $this->categories = $categories;
    }

    /**
     * Files a product under its categories; nothing is written when the terms already match or none resolve.
     *
     * @param int $postId The product's post id.
     * @param list<string> $path Cumulative dot-namespaced slugs, root first.
     *
     * @return bool True when the product's terms changed.
     */
    public function file(int $postId, array $path): bool {

        $termIds = ($this->categories ?? new CategorySynchronizer())->termIdsFor($path);

        if ($termIds === []) {
            return false;
        }

        if ($this->isAlreadyFiled($postId, $termIds)) {
            return false;
        }

        wp_set_object_terms($postId, $termIds, CategorySynchronizer::TAXONOMY, false);

        return true;
    }

    /**
     * Files an existing product again, once it is confirmed to still be the product that was paged.
     *
     * @param int $postId The product's post id.
     * @param int $canonicalId The canonical id the post carried when it was paged.
     * @param list<string> $path Cumulative dot-namespaced slugs, root first.
     *
     * @return bool True when the product's terms changed.
     */
    public function refile(int $postId, int $canonicalId, array $path): bool {

        if (!$this->isStillTheProduct($postId, $canonicalId)) {
            return false;
        }

        return $this->file($postId, $path);
    }

    /**
     * Is the post a live product that still carries this canonical id?
     *
     * @param int $postId The product's post id.
     * @param int $canonicalId The canonical id expected on it.
     *
     * @return bool True when the post may be filed.
     */
    private function isStillTheProduct(int $postId, int $canonicalId): bool {

        $post = get_post($postId);

        if (!$post instanceof WP_Post) {
            return false;
        }

        if ($post->post_type !== 'product') {
            return false;
        }

        if ($post->post_status === 'trash') {
            return false;
        }

        return (string) get_post_meta($postId, ProductLocator::META_CANONICAL_ID, true) === (string) $canonicalId;
    }

    /**
     * Does the product already carry exactly these terms?
     *
     * @param int $postId The product's post id.
     * @param list<int> $termIds The terms it should carry.
     *
     * @return bool True when nothing needs writing.
     */
    private function isAlreadyFiled(int $postId, array $termIds): bool {

        $current = wp_get_object_terms($postId, CategorySynchronizer::TAXONOMY, ['fields' => 'ids']);

        if (!is_array($current)) {
            return false;
        }

        $have = array_map('intval', $current);
        $want = $termIds;
        sort($have);
        sort($want);

        return $have === $want;
    }
}
