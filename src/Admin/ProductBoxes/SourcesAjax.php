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

namespace Fflmonkey\Feed\Admin\ProductBoxes;

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Admin\Views\ProductSourcesViews;

/**
 * Answers the product box's request for its Distributors tab over admin-ajax, as rendered markup.
 */
final class SourcesAjax {

    public const AJAX_ACTION = 'fflmonkey_feed_product_sources';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Wires the handler.
     *
     * @param Settings $settings Where the backend connection comes from.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * Hooks the admin-ajax action.
     *
     * @return void
     */
    public function register(): void {

        add_action('wp_ajax_' . self::AJAX_ACTION, [$this, 'handleAjax']);
    }

    /**
     * Sends the tab for the requested product to a shop manager who may edit it.
     *
     * @return void
     */
    public function handleAjax(): void {

        check_ajax_referer(self::AJAX_ACTION);

        $postId = isset($_POST['post_id']) ? absint(wp_unslash($_POST['post_id'])) : 0;

        if ($postId === 0 || !current_user_can('manage_woocommerce') || !current_user_can('edit_post', $postId)) {
            wp_send_json_error(['message' => __('You are not allowed to see what this product costs.', 'fflmonkey-data-feed-for-woocommerce')], 403);

            return;
        }

        $canonicalId = (string) get_post_meta($postId, '_fflmonkey_canonical_id', true);

        if ($canonicalId === '') {
            wp_send_json_error(['message' => __('This product is not from FFL Monkey.', 'fflmonkey-data-feed-for-woocommerce')], 404);

            return;
        }

        $state = (new SourcesPanel($this->settings))->fetch($postId, $canonicalId);

        ob_start();
        ProductSourcesViews::panel($state);

        wp_send_json_success(['html' => (string) ob_get_clean()]);
    }
}
