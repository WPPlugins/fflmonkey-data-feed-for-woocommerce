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

namespace Fflmonkey\Feed\Admin\Orders;

use WP_Post;
use WC_Order;
use Automattic\WooCommerce\Internal\DataStores\Orders\CustomOrdersTableController;

/**
 * What WordPress hands an order meta box, under either storage mode.
 */
final class OrderSubject {

    /**
     * Resolves the box's subject into an order: a `WC_Order` under HPOS, a `WP_Post` under legacy storage.
     *
     * @param mixed $subject What the hook passed.
     *
     * @return WC_Order|null The order, or null when the subject is neither.
     */
    public static function order($subject): ?WC_Order {

        if ($subject instanceof WC_Order) {
            return $subject;
        }

        if ($subject instanceof WP_Post) {
            $order = wc_get_order($subject->ID);

            return $order instanceof WC_Order ? $order : null;
        }

        return null;
    }

    /**
     * The screen the order editor runs on: WooCommerce's own page under HPOS, the `shop_order` post type otherwise.
     *
     * @return string The screen id.
     */
    public static function screenId(): string {

        if (class_exists(CustomOrdersTableController::class)
            && function_exists('wc_get_container')) {
            $controller = wc_get_container()->get(CustomOrdersTableController::class);

            if (method_exists($controller, 'custom_orders_table_usage_is_enabled')
                && $controller->custom_orders_table_usage_is_enabled()) {
                return wc_get_page_screen_id('shop-order');
            }
        }

        return 'shop_order';
    }
}
