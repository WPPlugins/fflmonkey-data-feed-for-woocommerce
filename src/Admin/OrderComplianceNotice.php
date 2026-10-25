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

use WC_Order;
use WC_Order_Item_Product;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Admin\Orders\OrderSubject;
use Fflmonkey\Feed\Admin\Views\OrderComplianceViews;
use Fflmonkey\Feed\Admin\Orders\Compliance\OrderCompliance;

use const Fflmonkey\Feed\VERSION;
use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The merchant's compliance notice on an order: at the top, a line per catalogue product restricted in the state the order ships to, and a line under each such item. Advisory; nothing is blocked.
 */
final class OrderComplianceNotice {

    private const STYLE_HANDLE = 'fflmonkey-feed-order-compliance';

    private const STYLESHEET = 'assets/css/order-compliance.css';

    /** Who sees it: whoever can open the order. */
    private const CAPABILITY = 'edit_shop_orders';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var OrderCompliance
     */
    private $compliance;

    /**
     * Wires the notice.
     *
     * @param Settings $settings Whether the store can ask the backend.
     */
    public function __construct(Settings $settings) {

        $this->settings   = $settings;
        $this->compliance = new OrderCompliance($settings);
    }

    /**
     * Hooks the notice into the order editor, and the item line into its items table.
     *
     * @return void
     */
    public function register(): void {

        add_action('current_screen', [$this, 'attach']);
        add_action('woocommerce_after_order_itemmeta', [$this, 'renderItemLine'], 10, 2);
    }

    /**
     * On the order editor of a connected store, hooks the notice and its stylesheet.
     *
     * @param mixed $screen The `WP_Screen` that `current_screen` passes.
     *
     * @return void
     */
    public function attach($screen): void {

        if (!is_object($screen) || !isset($screen->id) || !$this->settings->canCallBackend()) {
            return;
        }

        if ($screen->id !== OrderSubject::screenId() && $screen->id !== 'shop_order') {
            return;
        }

        add_action('admin_notices', [$this, 'renderNotice']);
        add_action('admin_enqueue_scripts', [$this, 'enqueue']);
    }

    /**
     * Loads the notice's stylesheet.
     *
     * @return void
     */
    public function enqueue(): void {

        $path = plugin_dir_path(PLUGIN_FILE) . self::STYLESHEET;

        wp_enqueue_style(self::STYLE_HANDLE, plugins_url(self::STYLESHEET, PLUGIN_FILE), [], file_exists($path) ? (string) filemtime($path) : VERSION);
    }

    /**
     * Prints the notice at the top of the order being edited.
     *
     * @return void
     */
    public function renderNotice(): void {

        if (!current_user_can(self::CAPABILITY)) {
            return;
        }

        $order  = self::editedOrder();
        $notice = $order === null ? null : $this->compliance->notice($order);

        if ($notice === null) {
            return;
        }

        OrderComplianceViews::notice($notice);
    }

    /**
     * Prints the line under an item of the order that is restricted in the state it ships to. Untyped: the hook passes what the template has.
     *
     * @param mixed $itemId The item's id.
     * @param mixed $item The order item.
     *
     * @return void
     */
    public function renderItemLine($itemId, $item = null): void {

        if (!$item instanceof WC_Order_Item_Product || !current_user_can(self::CAPABILITY) || !$this->settings->canCallBackend()) {
            return;
        }

        $order  = $item->get_order();
        $notice = $order instanceof WC_Order ? $this->compliance->notice($order) : null;

        if ($notice === null || !in_array((int) $itemId, $notice['item_ids'], true)) {
            return;
        }

        OrderComplianceViews::itemLine($notice['state']);
    }

    /**
     * The order the editor is open on: WooCommerce's `$theorder` under HPOS, the post under legacy storage.
     *
     * @return WC_Order|null The order, or null on any other page.
     */
    private static function editedOrder(): ?WC_Order {

        global $theorder, $post;

        return OrderSubject::order($theorder instanceof WC_Order ? $theorder : $post);
    }
}
