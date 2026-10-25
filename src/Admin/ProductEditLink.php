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

namespace Fflmonkey\Feed\Admin;

use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * Tells the merchant's screens where one of FFL Monkey's products opens in WordPress, over admin-ajax.
 */
final class ProductEditLink {

    public const AJAX_ACTION = 'fflmonkey_feed_product_edit_link';

    /**
     * Hooks the admin-ajax action.
     *
     * @return void
     */
    public function register(): void {

        add_action('wp_ajax_' . self::AJAX_ACTION, [$this, 'handleAjax']);
    }

    /**
     * Answers the product's edit screen, or null when the store has no post for it or the person may not edit it.
     *
     * @return void
     */
    public function handleAjax(): void {

        check_ajax_referer(self::AJAX_ACTION);

        $requested   = isset($_POST['product']) && is_scalar($_POST['product']) ? sanitize_text_field(wp_unslash((string) $_POST['product'])) : '';
        $canonicalId = self::requestedProductId($requested);
        $postId      = $canonicalId === null ? null : (new ProductLocator())->findByCanonicalId($canonicalId);

        if ($postId === null || !current_user_can('edit_post', $postId)) {
            wp_send_json_success(['url' => null]);
        }

        $url = get_edit_post_link($postId, 'raw');

        wp_send_json_success(['url' => is_string($url) && $url !== '' ? $url : null]);
    }

    /**
     * The product id the screens asked about.
     *
     * @param string $raw What the request carried, sanitised.
     *
     * @return int|null A positive id, or null when it carried none.
     */
    public static function requestedProductId(string $raw): ?int {

        $digits = trim($raw);

        if ($digits === '' || !ctype_digit($digits) || strlen($digits) > 18) {
            return null;
        }

        $productId = (int) $digits;

        return $productId > 0 ? $productId : null;
    }
}
