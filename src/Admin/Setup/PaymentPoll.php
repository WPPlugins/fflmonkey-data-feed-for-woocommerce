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
 * The plan screen's poll while the Stripe tab is open: `{entitled, expired, cancelled, failed}`.
 */
final class PaymentPoll {

    /**
     * Answer the poll with the backend's payment status for the licence in hand.
     *
     * @return void Sends JSON and exits.
     */
    public function answer(): void {

        if (!current_user_can('manage_woocommerce')) {
            wp_send_json(['entitled' => false, 'expired' => false], 403);
        }

        check_ajax_referer(ConnectSetup::ACTION);

        $session   = SetupSession::forCurrentUser();
        $token     = $session->token();
        $licenseId = (string) ($session->step()['license_id'] ?? '');

        if ($token === '' || $licenseId === '') {
            wp_send_json(['entitled' => false, 'expired' => true]);
        }

        $status = (new SetupApi(Plugin::instance()->connection(), $token))->paymentStatus($licenseId);

        wp_send_json([
            'entitled'  => $status['ok'] && !empty($status['body']['entitled']),
            'expired'   => $status['status'] === 410,
            'cancelled' => $status['ok'] && !empty($status['body']['cancelled']),
            'failed'    => $status['ok'] && !empty($status['body']['checkout_failed']),
        ]);
    }
}
