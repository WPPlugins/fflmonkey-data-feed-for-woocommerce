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

namespace Fflmonkey\Feed\Admin\Setup;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Connect\SetupApi;
use Fflmonkey\Feed\Admin\ConnectSetup;
use Fflmonkey\Feed\Connect\SetupSession;

/**
 * The account screens' poll while a "Continue with" window is open: signed in yet, and where next.
 */
final class SocialPoll {

    /**
     * Answer the poll: not yet, expired, or signed in with the screen that follows.
     *
     * @return void Sends JSON and exits.
     */
    public function answer(): void {

        if (!current_user_can('manage_woocommerce')) {
            wp_send_json(['signed_in' => false, 'expired' => false], 403);
        }

        check_ajax_referer(ConnectSetup::ACTION);

        $token = SetupSession::forCurrentUser()->token();

        if ($token === '') {
            wp_send_json(['signed_in' => false, 'expired' => true]);
        }

        $api   = new SetupApi(Plugin::instance()->connection(), $token);
        $state = $api->session();

        if ($state['status'] === 410) {
            wp_send_json(['signed_in' => false, 'expired' => true]);
        }

        if (!$state['ok'] || empty($state['body']['signed_in'])) {
            wp_send_json(['signed_in' => false, 'expired' => false]);
        }

        wp_send_json(['signed_in' => true, 'expired' => false, 'next' => (new Landing())->land($api->createLicense(true))]);
    }
}
