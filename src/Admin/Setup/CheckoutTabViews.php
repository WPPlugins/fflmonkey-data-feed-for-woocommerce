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

use Fflmonkey\Feed\Support\ErrorReference;

/**
 * The payment tab when checkout could not start (`checkout-tab.blade.php`): one landed card per state, for setup and for subscribing again.
 */
final class CheckoutTabViews {

    /**
     * Draws the payment tab for a state, in the frame with the product and the secure checkout note beside the brand.
     *
     * @param string $state `already_paid`, `link_expired`, `bad_plan`, `not_renewable` or `stripe_error`.
     * @param string $message FFL Monkey's own sentence for a Stripe refusal, or ''.
     * @param string $reference The reference the failure was logged under, or ''.
     *
     * @return void
     */
    public static function render(string $state, string $message, string $reference): void {

        ConnectView::open([
            'brand_right' => '',
            'brand_note'  => __('Secure checkout by Stripe', 'fflmonkey-data-feed-for-woocommerce'),
            'product'     => true,
        ]);
        LandedCardView::open(LandedState::tone($state), self::title($state));
        self::body($state, $message);
        LandedCardView::muted(self::referenceLine($state, $reference));
        LandedCardView::close();
        ConnectView::close();
    }

    /**
     * The reference a failure was logged under, as the card's small print; the states that are no failure print none.
     *
     * @param string $state The state.
     * @param string $reference The reference, or ''.
     *
     * @return string "Reference: …", or ''.
     */
    private static function referenceLine(string $state, string $reference): string {

        if (in_array($state, ['already_paid', 'link_expired'], true)) {
            return '';
        }

        return ErrorReference::appendTo('', $reference);
    }

    /**
     * The card's title for a state.
     *
     * @param string $state The state.
     *
     * @return string The title.
     */
    private static function title(string $state): string {

        switch ($state) {
            case 'already_paid':
                return __('Already subscribed', 'fflmonkey-data-feed-for-woocommerce');
            case 'link_expired':
                return __('This link has expired', 'fflmonkey-data-feed-for-woocommerce');
            case 'bad_plan':
                return __('That plan is not available', 'fflmonkey-data-feed-for-woocommerce');
            case 'not_renewable':
                return __('This licence cannot be renewed here', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('We could not start checkout', 'fflmonkey-data-feed-for-woocommerce');
        }
    }

    /**
     * The card's lines for a state, above the small print.
     *
     * @param string $state The state.
     * @param string $message FFL Monkey's own sentence for a Stripe refusal, or ''.
     *
     * @return void
     */
    private static function body(string $state, string $message): void {

        switch ($state) {
            case 'already_paid':
                self::alreadyPaid();

                return;
            case 'link_expired':
                self::linkExpired();

                return;
            case 'bad_plan':
                self::badPlan();

                return;
            case 'not_renewable':
                self::notRenewable();

                return;
            default:
                self::stripeError($message);
        }
    }

    /**
     * Already subscribed: nothing charged, and the page in the store carries on.
     *
     * @return void
     */
    private static function alreadyPaid(): void {

        ?>
            <p><?php esc_html_e('This licence already has an active subscription. Nothing was charged, and no second subscription was made.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <p><?php esc_html_e('The Data Feed page in your store carries on by itself.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <p class="muted"><?php esc_html_e('You can close this tab.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }

    /**
     * The setup link expired: go back, reload, press again.
     *
     * @return void
     */
    private static function linkExpired(): void {

        ?>
            <p><?php esc_html_e('Nothing was charged and nothing changed. The button you pressed works for a limited time.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <p><?php esc_html_e("Go back to the Data Feed page in your store's admin, reload it, and press the button again.", 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <p class="muted"><?php esc_html_e('You can close this tab.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }

    /**
     * A plan not on sale: choose again.
     *
     * @return void
     */
    private static function badPlan(): void {

        ?>
            <p><?php esc_html_e('Nothing was charged.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <p><?php esc_html_e('Close this tab and choose a plan again on the Data Feed page. If it keeps happening, contact support.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }

    /**
     * A licence a payment does not restore: contact support.
     *
     * @return void
     */
    private static function notRenewable(): void {

        ?>
            <p><?php esc_html_e('Nothing was charged.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <p><?php esc_html_e('Close this tab and contact support from the Support button on the Data Feed page.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }

    /**
     * Stripe refused: try again, with FFL Monkey's own sentence, which says nothing was charged, in place of the general one when it sent one.
     *
     * @param string $message FFL Monkey's own sentence, or ''.
     *
     * @return void
     */
    private static function stripeError(string $message): void {

        ?>
            <p><?php echo esc_html($message === '' ? __('Nothing was charged. Something went wrong on our side.', 'fflmonkey-data-feed-for-woocommerce') : $message); ?></p>
            <p><?php esc_html_e('Close this tab and try again from the Data Feed page. If it happens again, contact support and we will sort it out.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }
}
