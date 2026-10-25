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

// The options table is $wpdb's own; every name goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use WC_Cache_Helper;

/**
 * Makes a fast-lane write visible to everything that reads through a cache, without firing a save.
 */
final class CacheInvalidation {

    /** Product-scoped WooCommerce transients, as `ProductUtil::delete_product_specific_transients()` names them. */
    private const PRODUCT_TRANSIENT_PREFIXES = [
        'wc_product_children_',
        'wc_var_prices_',
        'wc_related_',
        'wc_child_has_weight_',
        'wc_child_has_dimensions_',
    ];

    /** Store-wide transients any price or stock movement makes stale. */
    private const GLOBAL_TRANSIENTS = [
        'wc_products_onsale',
        'wc_featured_products',
        'wc_outofstock_count',
        'wc_low_stock_count',
    ];

    /**
     * Drops one product's post and meta caches and its lookup-table copy, and says its transients were purged.
     *
     * @param int $postId The post.
     *
     * @return void
     */
    public function forProduct(int $postId): void {

        clean_post_cache($postId);
        wp_cache_delete('lookup_table', 'object_' . $postId);

        do_action('woocommerce_delete_product_transients', $postId);
    }

    /**
     * Drops the product-scoped transients of a whole batch: one DELETE when they live in wp_options, delete_transient() under an object cache.
     *
     * @param list<int> $postIds The batch's posts.
     *
     * @return void
     */
    public function productTransients(array $postIds): void {

        if (wp_using_ext_object_cache()) {
            foreach ($postIds as $postId) {
                foreach (self::PRODUCT_TRANSIENT_PREFIXES as $prefix) {
                    delete_transient($prefix . $postId);
                }
            }

            return;
        }

        $this->deleteTransientRows($this->transientRowNames($postIds));
    }

    /**
     * Drops the store-wide counts and bumps the product transient versions, once per event.
     *
     * @return void
     */
    public function storeWide(): void {

        foreach (self::GLOBAL_TRANSIENTS as $transient) {
            delete_transient($transient);
        }

        if (class_exists('WC_Cache_Helper')) {
            WC_Cache_Helper::get_transient_version('product', true);
            WC_Cache_Helper::get_transient_version('product_query', true);
        }
    }

    /**
     * The option names of each product's transients, value and timeout alike.
     *
     * @param list<int> $postIds The posts.
     *
     * @return list<string> The option names.
     */
    private function transientRowNames(array $postIds): array {

        $names = [];

        foreach ($postIds as $postId) {
            foreach (self::PRODUCT_TRANSIENT_PREFIXES as $prefix) {
                $names[] = '_transient_' . $prefix . $postId;
                $names[] = '_transient_timeout_' . $prefix . $postId;
            }
        }

        return $names;
    }

    /**
     * Deletes option rows in one statement and forgets them in the request's option cache.
     *
     * @param list<string> $names The option names.
     *
     * @return void
     */
    private function deleteTransientRows(array $names): void {

        global $wpdb;

        if ($names === []) {
            return;
        }

        $placeholders = implode(',', array_fill(0, count($names), '%s'));

        $wpdb->query($wpdb->prepare(
            "DELETE FROM {$wpdb->options} WHERE option_name IN ({$placeholders})",
            $names
        ));

        foreach ($names as $name) {
            wp_cache_delete($name, 'options');
        }

        wp_cache_delete('notoptions', 'options');
        wp_cache_delete('alloptions', 'options');
    }
}
