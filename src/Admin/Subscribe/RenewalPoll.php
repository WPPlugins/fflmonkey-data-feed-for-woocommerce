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

namespace Fflmonkey\Feed\Admin\Subscribe;

use Fflmonkey\Feed\Plugin;

/**
 * The waiting card's question while a payment lands: is the licence active yet.
 */
final class RenewalPoll {

    /** The admin-ajax action the waiting card asks, and its nonce action. */
    public const ACTION = 'fflmonkey_feed_renewal_poll';

    /**
     * Answers with FFL Monkey's renewal answer, read for the waiting card.
     *
     * @return void Sends JSON and exits.
     */
    public function answer(): void {

        if (!current_user_can('manage_woocommerce')) {
            wp_send_json(['entitled' => false, 'expired' => false, 'cancelled' => false], 403);
        }

        check_ajax_referer(self::ACTION);

        $answer = (new RenewalClient(Plugin::instance()->settings()))->show();

        wp_send_json(RenewalAnswer::poll($answer['status'], $answer['body']));
    }
}
