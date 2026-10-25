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

use WC_Product;

// A core table named from $wpdb's own property; every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB

/**
 * Strips every `_fflmonkey_*` meta key from a product WooCommerce's "Duplicate" made, so the copy is the merchant's from the moment it exists.
 */
final class DuplicationGuard {

    /**
     * Hooks the strip after WooCommerce builds the duplicate, before the merchant sees it.
     *
     * @return void
     */
    public function register(): void {

        add_action('woocommerce_product_duplicate', [$this, 'strip'], 10, 2);
    }

    /**
     * Removes the sync identity from the copy and clears its meta cache.
     *
     * @param WC_Product $duplicate The freshly created copy.
     * @param WC_Product|null $original The product copied; unused.
     *
     * @return void
     */
    public function strip($duplicate, $original = null): void {

        if (!$duplicate instanceof WC_Product) {
            return;
        }

        $postId = $duplicate->get_id();

        if ($postId <= 0) {
            return;
        }

        global $wpdb;

        // `_ffl\_%`: the underscore after ffl is escaped so another plugin's `_fflX_` keys are not swept.
        $wpdb->query($wpdb->prepare(
            "DELETE FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key LIKE %s",
            $postId,
            $wpdb->esc_like('_fflmonkey_') . '%'
        ));

        if (function_exists('wp_cache_delete')) {
            wp_cache_delete($postId, 'post_meta');
        }
    }
}
