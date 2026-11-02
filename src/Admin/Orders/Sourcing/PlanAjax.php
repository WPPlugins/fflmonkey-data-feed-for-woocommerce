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

namespace Fflmonkey\Feed\Admin\Orders\Sourcing;

use WC_Order;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Admin\Orders\OrderLines;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Admin\Views\SourcingPlanViews;
use Fflmonkey\Feed\Admin\Views\OrderFulfillmentBoxViews;

/**
 * Answers the order box's request for its plan over admin-ajax, as rendered markup: the cheapest way, or the way the shop manager chose.
 */
final class PlanAjax {

    public const AJAX_ACTION = 'fflmonkey_feed_sourcing_plan';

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
     * Sends the box for the requested order to a shop manager, with the distributor chosen for each line when one was.
     *
     * @return void
     */
    public function handleAjax(): void {

        check_ajax_referer(self::AJAX_ACTION);

        if (!current_user_can('manage_woocommerce')) {
            wp_send_json_error(['message' => __('You are not allowed to see what this order costs.', 'fflmonkey-data-feed-for-woocommerce')], 403);

            return;
        }

        $orderId = isset($_POST['order_id']) ? absint(wp_unslash($_POST['order_id'])) : 0;
        $order   = wc_get_order($orderId);

        if (!$order instanceof WC_Order) {
            wp_send_json_error(['message' => __('This order could not be found.', 'fflmonkey-data-feed-for-woocommerce')], 404);

            return;
        }

        $pins = isset($_POST['pins']) ? map_deep(wp_unslash($_POST['pins']), 'sanitize_text_field') : [];

        wp_send_json_success(['html' => $this->render($order, $pins)]);
    }

    /**
     * The box for one order: the plan, or why there is none.
     *
     * @param WC_Order $order The order.
     * @param mixed $pins The distributor chosen for each line, by line key, as the form sent them; anything else is the cheapest way.
     *
     * @return string The markup.
     */
    public function render(WC_Order $order, $pins = []): string {

        $lines = SourcingLines::fromOrder($order);

        if ($lines === []) {
            return self::capture(static function (): void {

                SourcingPlanViews::panel(['quoted_at' => '', 'is_pinned' => false, 'is_pin_ignored' => false, 'answer' => null, 'lines' => [], 'ships' => null]);
            });
        }

        $shipTo  = OrderShipTo::read($order);
        $request = PlanRequest::build($lines, $shipTo, PlanPins::narrow($pins, array_column($lines, 'key')));

        try {
            $response = (new PlanClient($this->settings))->plan($request);
        } catch (BackendException $exception) {
            $reference = PluginLog::write('warning', sprintf('Sourcing plan for order %d failed: %s', $order->get_id(), $exception->getMessage()), $exception->reference());

            return self::capture(static function () use ($exception, $reference, $order): void {

                SourcingPlanViews::failed($exception->licenseState(), ErrorReference::shownFor($exception->status(), $reference));
                self::localTable($order);
            });
        }

        $rows = PlanRows::build($response, $request, OrderFacts::read($order, $lines, $shipTo));

        return self::capture(static function () use ($rows): void {

            SourcingPlanViews::panel($rows);
        });
    }

    /**
     * The order's lines as the store knows them, with no backend: source, cost now and what the buyer paid.
     *
     * @param WC_Order $order The order.
     *
     * @return void
     */
    private static function localTable(WC_Order $order): void {

        $lines = OrderLines::fromOrder($order);

        OrderFulfillmentBoxViews::table(OrderLines::forDisplay($lines));
        OrderFulfillmentBoxViews::todayNote();

        if (!OrderLines::isCostKnown($lines)) {
            OrderFulfillmentBoxViews::dashNote();
        }
    }

    /**
     * What a view prints, as a string.
     *
     * @param callable $render Prints the markup.
     *
     * @return string The markup.
     */
    private static function capture(callable $render): string {

        ob_start();
        $render();

        return (string) ob_get_clean();
    }
}
