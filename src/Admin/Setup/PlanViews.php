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

/**
 * Choose a plan, the wait while the payment tab is open, and what the payment tab says when checkout could not start.
 */
final class PlanViews {

    /**
     * Choose how you pay: the product and its price beside the plans, with one button that opens the payment in a new tab.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function plan(array $screen): void {

        $menu = PlanMenu::fromPlans((array) $screen['plans']);

        ConnectView::open([
            'brand_right' => '',
            'brand_note'  => __('Secure checkout by Stripe', 'fflmonkey-data-feed-for-woocommerce'),
            'product'     => true,
            'wide'        => true,
            'wrap'        => 'wrap--plan',
        ]);
        ?>

    <?php if ((string) $screen['error'] !== '') : ?>
        <div class="notice notice-error inline"><p><?php echo esc_html((string) $screen['error']); ?></p></div>
    <?php endif; ?>

    <div id="ffl-picker">
        <?php self::cancelledNotice(); ?>
        <?php self::failedNotice(); ?>
        <?php if ($menu['ordered'] === []) : ?>
            <?php self::nothingOnSale(); ?>
        <?php else : ?>
            <form method="POST"
                  action="<?php echo esc_url(ConnectView::postUrl()); ?>"
                  target="_blank"
                  rel="noopener"
                  class="checkout"
                  id="ffl-plan"
                  data-ffl-plan>
                <?php ConnectView::fields('checkout', ['license_id' => (string) $screen['license_id']]); ?>
                <?php PlanProductView::render($screen, $menu); ?>
                <?php PlanChoiceView::render($screen, $menu); ?>
            </form>
        <?php endif; ?>
    </div>

        <?php
        self::waitingCard($menu['ordered'] !== []);
        self::continueForm();
        ConnectView::close();
    }

    /**
     * The notice the plans show again after the merchant pressed Back on Stripe's page; hidden until then.
     *
     * @return void
     */
    public static function cancelledNotice(): void {

        ?>
        <div class="notice notice-info inline" id="ffl-cancelled" hidden>
            <p><?php esc_html_e('Checkout was cancelled, and nothing was charged. Pick a plan when you are ready.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        </div>
        <?php
    }

    /**
     * The notice the plans show again when the checkout did not start; hidden until then.
     *
     * @return void
     */
    public static function failedNotice(): void {

        ?>
        <div class="notice notice-error inline" id="ffl-checkout-failed" hidden>
            <p><?php esc_html_e('Checkout could not be started, and nothing was charged. Pick a plan to try again.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        </div>
        <?php
    }

    /**
     * What the screen says in place of the plans when none is on sale.
     *
     * @return void
     */
    public static function nothingOnSale(): void {

        ?>
            <div class="notice notice-error inline"><p><?php esc_html_e('No plan is on sale right now. Contact support and we will sort it out.', 'fflmonkey-data-feed-for-woocommerce'); ?></p></div>
        <?php
    }

    /**
     * The payment tab when checkout could not start (`checkout-tab.blade.php`): already paid, expired, a bad plan, or Stripe refusing.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function checkoutTab(array $screen): void {

        CheckoutTabViews::render(LandedState::forCheckoutTab((string) $screen['outcome']), '', (string) ($screen['reference'] ?? ''));
    }

    /**
     * The card shown while the payment tab is open: the ring turning, and the way back to the plans.
     *
     * @param bool $canReopen Whether there is a plan form to open the payment page again from.
     * @param bool $isShown Whether it shows at once, for a payment already on its way; the page's script then waits from the start.
     *
     * @return void
     */
    public static function waitingCard(bool $canReopen, bool $isShown = false): void {

        LandedCardView::open(LandedState::tone('waiting'), __('Waiting for payment', 'fflmonkey-data-feed-for-woocommerce'), 'ffl-waiting', !$isShown);
        ?>
            <p><?php esc_html_e('Finish checkout in the tab that just opened. This page carries on by itself once the payment lands.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <?php if ($canReopen) : ?>
                <p><button type="submit" form="ffl-plan" class="button"><?php esc_html_e('Open the payment page again', 'fflmonkey-data-feed-for-woocommerce'); ?></button></p>
            <?php endif; ?>
            <p class="muted"><?php esc_html_e('Closed the tab or changed your mind?', 'fflmonkey-data-feed-for-woocommerce'); ?> <a href="<?php echo esc_url(ConnectView::page()); ?>"><?php esc_html_e('Choose a plan again', 'fflmonkey-data-feed-for-woocommerce'); ?></a>.</p>
        <?php
        LandedCardView::close();
    }

    /**
     * The form the wait submits once the payment lands: setup's last step.
     *
     * @return void
     */
    private static function continueForm(): void {

        ?>
    <form method="POST"
          action="<?php echo esc_url(ConnectView::postUrl()); ?>"
          id="ffl-continue">
        <?php ConnectView::fields('finish'); ?>
        <noscript>
            <p style="margin-top:16px">
                <button type="submit" class="button button-primary">
                    <?php esc_html_e('I have paid, continue', 'fflmonkey-data-feed-for-woocommerce'); ?>
                </button>
            </p>
        </noscript>
    </form>
        <?php
    }
}
