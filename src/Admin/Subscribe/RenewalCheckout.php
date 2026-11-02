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
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Admin\Setup\Checkout;
use Fflmonkey\Feed\Admin\Setup\SetupFlash;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Admin\Setup\ConnectView;

/**
 * The plans' form, in the new tab it opened: FFL Monkey opens Stripe Checkout for the plan, server to server, and the tab goes there, or to a card saying why it could not.
 */
final class RenewalCheckout {

    /** The admin-post action the plans post, and its nonce action. */
    public const ACTION = 'fflmonkey_feed_renewal_checkout';

    /** How long FFL Monkey's own sentence for a Stripe refusal may be. */
    private const MESSAGE_LENGTH = 300;

    /**
     * Opens Stripe Checkout for the plan posted, or the payment tab's card.
     *
     * @return void Redirects and exits.
     */
    public function handle(): void {

        if (!current_user_can('manage_woocommerce')) {
            wp_die(esc_html__('Insufficient permissions.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        check_admin_referer(self::ACTION);

        $plan   = isset($_POST['plan']) ? sanitize_text_field(wp_unslash($_POST['plan'])) : '';
        $answer = (new RenewalClient(Plugin::instance()->settings()))->checkout($plan);
        $url    = (string) ($answer['body']['url'] ?? '');

        if (RenewalAnswer::checkout($answer['status'], $answer['body']) === 'open' && Checkout::isStripeCheckout($url)) {
            Checkout::allowRedirectToStripe();
            self::redirect($url);
        }

        self::redirect(self::tab($answer));
    }

    /**
     * The payment tab's card for a press that did not open Stripe.
     *
     * @param array{status: int, body: array<string, mixed>, reference: string} $answer What FFL Monkey answered.
     *
     * @return string The card's address.
     */
    private static function tab(array $answer): string {

        $outcome   = RenewalAnswer::checkout($answer['status'], $answer['body']);
        $reference = $answer['reference'];

        if ($outcome === 'open') {
            $outcome   = 'stripe_error';
            $reference = PluginLog::write('error', 'Subscribing again answered an address that is not Stripe Checkout.');
        }

        if ($outcome === 'stripe_error' && $reference === '') {
            $reference = PluginLog::write('error', sprintf('Subscribing again could not open checkout: HTTP %d.', $answer['status']));
        }

        if ($outcome === 'stripe_error' && is_string($answer['body']['message'] ?? null)) {
            SetupFlash::error(mb_substr(sanitize_text_field($answer['body']['message']), 0, self::MESSAGE_LENGTH));
        }

        $query     = [RenewalTab::PARAM => $outcome];
        $reference = ErrorReference::shownFor($answer['status'], $reference);

        if ($reference !== '') {
            $query[RenewalTab::REFERENCE] = $reference;
        }

        return ConnectView::page($query);
    }

    /**
     * Sends the tab on. Typed `void` because the plugin's PHP floor predates `never`.
     *
     * @param string $url Where to.
     *
     * @return void Exits.
     */
    private static function redirect(string $url): void {

        wp_safe_redirect($url);
        exit;
    }
}
