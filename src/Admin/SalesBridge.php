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

use Throwable;
use InvalidArgumentException;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Reports\SalesReport;
use Fflmonkey\Feed\Support\ErrorReference;

/**
 * Hands the merchant's screens a month of this store's sales over admin-ajax: totals only.
 */
final class SalesBridge {

    public const AJAX_ACTION = 'fflmonkey_feed_sales';

    /**
     * Hooks the admin-ajax action.
     *
     * @return void
     */
    public function register(): void {

        add_action('wp_ajax_' . self::AJAX_ACTION, [$this, 'handleAjax']);
    }

    /**
     * Answers one month's report to the signed-in shop manager.
     *
     * @return void
     */
    public function handleAjax(): void {

        check_ajax_referer(self::AJAX_ACTION);

        if (!current_user_can('manage_woocommerce')) {
            wp_send_json_error(['message' => __('You are not allowed to see sales.', 'fflmonkey-data-feed-for-woocommerce')], 403);
        }

        $month = isset($_POST['month']) ? sanitize_text_field(wp_unslash((string) $_POST['month'])) : '';

        if (!function_exists('wc_get_orders')) {
            wp_send_json_error(['message' => __('WooCommerce is not active.', 'fflmonkey-data-feed-for-woocommerce')], 503);
        }

        try {
            wp_send_json_success(SalesReport::forMonth($month));
        } catch (InvalidArgumentException $exception) {
            self::logged($exception->getMessage(), 'warning', $exception);
            wp_send_json_error(['message' => $exception->getMessage()], 422);
        } catch (Throwable $exception) {
            wp_send_json_error(['message' => self::logged(__('Your store could not add up its sales.', 'fflmonkey-data-feed-for-woocommerce'), 'error', $exception)], 500);
        }
    }

    /**
     * Logs a failed report under a new reference and answers the sentence with it.
     *
     * @param string $message The sentence the merchant reads.
     * @param string $level `warning` or `error`.
     * @param Throwable $exception What the report threw.
     *
     * @return string The sentence, then its reference.
     */
    private static function logged(string $message, string $level, Throwable $exception): string {

        return ErrorReference::appendTo($message, PluginLog::write($level, 'Sales report failed: ' . $exception->getMessage()));
    }
}
