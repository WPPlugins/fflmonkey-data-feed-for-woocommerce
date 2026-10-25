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
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Admin\Orders\OrderLines;
use Fflmonkey\Feed\Admin\Orders\OrderSubject;
use Fflmonkey\Feed\Admin\Views\SourcingPlanViews;
use Fflmonkey\Feed\Admin\Orders\Sourcing\PlanAjax;
use Fflmonkey\Feed\Admin\Views\OrderFulfillmentBoxViews;

use const Fflmonkey\Feed\VERSION;
use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The box on an order with catalogue lines: the cheapest way to buy it with shipping and each line's distributors for a connected store, else which distributor each line comes from and what it costs today.
 */
final class OrderFulfillmentBox {

    private const SCRIPT_HANDLE = 'fflmonkey-feed-order-sourcing';

    private const SCRIPT = 'assets/js/order-sourcing.js';

    private const STYLESHEET = 'assets/css/order-sourcing.css';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Wires the box.
     *
     * @param Settings $settings Whether the store can ask the backend for the distributors.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * Hooks the box, its assets and its panel's admin-ajax action into the order editor.
     *
     * @return void
     */
    public function register(): void {

        add_action('add_meta_boxes', [$this, 'addBox'], 10, 2);
        add_action('admin_enqueue_scripts', [$this, 'enqueue']);
        (new PlanAjax($this->settings))->register();
    }

    /**
     * Loads the panel's script and stylesheet on the order editor of a connected store.
     *
     * @return void
     */
    public function enqueue(): void {

        $screen = function_exists('get_current_screen') ? get_current_screen() : null;

        if ($screen === null || !$this->settings->canCallBackend() || !current_user_can('manage_woocommerce')) {
            return;
        }

        if ($screen->id !== OrderSubject::screenId() && $screen->id !== 'shop_order') {
            return;
        }

        wp_enqueue_style(self::SCRIPT_HANDLE, plugins_url(self::STYLESHEET, PLUGIN_FILE), [], self::version(self::STYLESHEET));
        wp_enqueue_script(self::SCRIPT_HANDLE, plugins_url(self::SCRIPT, PLUGIN_FILE), [], self::version(self::SCRIPT), true);
        wp_localize_script(self::SCRIPT_HANDLE, 'fflmonkeyFeedSourcing', [
            'ajaxUrl'     => admin_url('admin-ajax.php'),
            'action'      => PlanAjax::AJAX_ACTION,
            'nonce'       => wp_create_nonce(PlanAjax::AJAX_ACTION),
            'loadingText' => __('Asking FFL Monkey which distributors carry these items…', 'fflmonkey-data-feed-for-woocommerce'),
            'failedText'  => __('The distributors could not be loaded. FFL Monkey did not answer.', 'fflmonkey-data-feed-for-woocommerce'),
            'retryLabel'  => __('Try again', 'fflmonkey-data-feed-for-woocommerce'),
            'quotingText' => __('Quoting...', 'fflmonkey-data-feed-for-woocommerce'),
        ]);
    }

    /**
     * Adds the box to an order that has at least one line from the catalogue. Untyped: the hook fires for every screen.
     *
     * @param mixed $screenId The screen the boxes are being added to.
     * @param mixed $subject The post or order, when there is one.
     *
     * @return void
     */
    public function addBox($screenId, $subject = null): void {

        // Cost prices: staff who edit orders do not get to read what the merchant pays.
        if (!current_user_can('manage_woocommerce')) {
            return;
        }

        $screen = OrderSubject::screenId();

        if ($screenId !== $screen && $screenId !== 'shop_order') {
            return;
        }

        $order = OrderSubject::order($subject);

        if (!$order instanceof WC_Order || OrderLines::fromOrder($order) === []) {
            return;
        }

        add_meta_box(
            'fflmonkey-feed-fulfillment',
            __('FFL Data Feed: sourcing', 'fflmonkey-data-feed-for-woocommerce'),
            [$this, 'render'],
            $screen,
            'normal',
            'default'
        );
    }

    /**
     * Prints the box.
     *
     * @param mixed $subject The post under legacy storage, the order under HPOS.
     *
     * @return void
     */
    public function render($subject = null): void {

        $order = OrderSubject::order($subject);

        if (!$order instanceof WC_Order) {
            return;
        }

        $lines = OrderLines::fromOrder($order);

        if ($lines === []) {
            return;
        }

        if ($this->settings->canCallBackend()) {
            SourcingPlanViews::shell((int) $order->get_id());

            return;
        }

        OrderFulfillmentBoxViews::table(OrderLines::forDisplay($lines));
        OrderFulfillmentBoxViews::todayNote();

        if (!OrderLines::isCostKnown($lines)) {
            OrderFulfillmentBoxViews::dashNote();
        }
    }

    /**
     * An asset's version: its modification time, so a changed file is fetched again.
     *
     * @param string $relative The asset's path inside the plugin.
     *
     * @return string The version.
     */
    private static function version(string $relative): string {

        $path = plugin_dir_path(PLUGIN_FILE) . $relative;

        return file_exists($path) ? (string) filemtime($path) : VERSION;
    }
}
