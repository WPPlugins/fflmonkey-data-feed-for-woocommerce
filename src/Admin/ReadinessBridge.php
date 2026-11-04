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

use Fflmonkey\Feed\Admin\Readiness\StoreReadiness;

/**
 * Hands the merchant's screens what this store has that lets it sell, over admin-ajax: read here, and nothing leaves the store.
 */
final class ReadinessBridge {

    public const AJAX_ACTION = 'fflmonkey_feed_readiness';

    /**
     * Hooks the admin-ajax action.
     *
     * @return void
     */
    public function register(): void {

        add_action('wp_ajax_' . self::AJAX_ACTION, [$this, 'handleAjax']);
    }

    /**
     * Answers the facts to the signed-in shop manager.
     *
     * @return void
     */
    public function handleAjax(): void {

        check_ajax_referer(self::AJAX_ACTION);

        if (!current_user_can('manage_woocommerce')) {
            wp_send_json_error(['message' => __('You are not allowed to manage this website.', 'fflmonkey-data-feed-for-woocommerce')], 403);
        }

        wp_send_json_success(StoreReadiness::read());
    }
}
