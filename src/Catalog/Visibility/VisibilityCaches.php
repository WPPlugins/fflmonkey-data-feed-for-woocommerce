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

namespace Fflmonkey\Feed\Catalog\Visibility;

use WC_Cache_Helper;
use Fflmonkey\Feed\Catalog\ImageLock\CacheFlush;

/**
 * What the shop, search, product pages and the Store API read through a cache, made to see a status changed by SQL.
 */
final class VisibilityCaches {

    /**
     * After each chunk: the posts' cached rows and meta, and every cached post query.
     *
     * @param list<int> $postIds The chunk's posts.
     *
     * @return void
     */
    public function forgetPosts(array $postIds): void {

        if ($postIds === []) {
            return;
        }

        wp_cache_delete_multiple($postIds, 'posts');
        wp_cache_delete_multiple($postIds, 'post_meta');
        wp_cache_set_posts_last_changed();
    }

    /**
     * Once a pass is over: WooCommerce's product transients and query versions, the object cache and the common page caches.
     *
     * @return void
     */
    public function afterPass(): void {

        if (function_exists('wc_delete_product_transients')) {
            wc_delete_product_transients();
        }

        if (class_exists('WC_Cache_Helper')) {
            WC_Cache_Helper::get_transient_version('product_query', true);
        }

        CacheFlush::all();
    }
}
