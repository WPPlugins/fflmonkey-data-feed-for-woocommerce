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

use Fflmonkey\Feed\Admin\ConnectPage;
use Fflmonkey\Feed\Admin\Setup\PlanMenu;
use Fflmonkey\Feed\Admin\Setup\PlanViews;
use Fflmonkey\Feed\Admin\Setup\ConnectView;
use Fflmonkey\Feed\Admin\Setup\LandedState;
use Fflmonkey\Feed\Admin\Setup\PlanChoiceView;
use Fflmonkey\Feed\Admin\Setup\PlanProductView;
use Fflmonkey\Feed\Admin\Setup\CheckoutTabViews;

/**
 * "Subscribe to continue": the onboarding's plan step, for a connected store whose licence billing stopped, and the wait while a payment lands.
 */
final class SubscribeViews {

    /**
     * The plan step with the reason above the plans, the account in place of Sign out, and a wait that reopens this page.
     *
     * @param array<string,mixed> $screen The plan step's facts, plus `reason` (tone and text), `chosen_plan` and `account_url`.
     *
     * @return void
     */
    public static function screen(array $screen): void {

        $menu = PlanMenu::fromPlans((array) $screen['plans']);

        ConnectView::open([
            'brand_right' => '',
            'brand_note'  => __('Secure checkout by Stripe', 'fflmonkey-data-feed-for-woocommerce'),
            'product'     => true,
            'wide'        => true,
            'wrap'        => 'wrap--plan',
        ]);
        ?>

    <div id="ffl-picker">
        <?php self::reason((array) $screen['reason']); ?>
        <?php PlanViews::cancelledNotice(); ?>
        <?php if ($menu['ordered'] === []) : ?>
            <?php PlanViews::nothingOnSale(); ?>
        <?php else : ?>
            <form method="POST"
                  action="<?php echo esc_url(admin_url('admin-post.php')); ?>"
                  target="_blank"
                  rel="noopener"
                  class="checkout"
                  id="ffl-plan"
                  data-ffl-plan>
                <?php self::checkoutFields(); ?>
                <?php PlanProductView::render($screen, $menu); ?>
                <?php PlanChoiceView::render($screen, $menu); ?>
            </form>
        <?php endif; ?>
    </div>

        <?php
        PlanViews::waitingCard($menu['ordered'] !== []);
        self::reopenForm();
        ConnectView::close();
    }

    /**
     * The wait alone, for a payment already on its way: it asks from the start and reopens this page once the licence is active.
     *
     * @return void
     */
    public static function waiting(): void {

        ConnectView::open([
            'brand_right' => '',
            'brand_note'  => __('Secure checkout by Stripe', 'fflmonkey-data-feed-for-woocommerce'),
            'product'     => true,
            'wide'        => true,
            'wrap'        => 'wrap--plan',
        ]);
        ?>

    <div id="ffl-picker" hidden></div>

        <?php
        PlanViews::waitingCard(false, true);
        self::reopenForm();
        ConnectView::close();
    }

    /**
     * The payment tab when checkout could not start: already paid, a plan not on sale, a licence a payment does not restore, or Stripe refusing.
     *
     * @param string $outcome `already_paid`, `bad_plan`, `not_renewable` or `stripe_error`.
     * @param string $message FFL Monkey's own sentence for a Stripe refusal, or ''.
     * @param string $reference The reference the failure was logged under, or ''.
     *
     * @return void
     */
    public static function checkoutTab(string $outcome, string $message, string $reference): void {

        CheckoutTabViews::render(LandedState::forCheckoutTab($outcome), $message, $reference);
    }

    /**
     * Why the store is asked to subscribe, inside the plans so it hides with them while the payment tab is open.
     *
     * @param array<string,mixed> $reason The reason's `tone` (`warning` or `info`) and `text`.
     *
     * @return void
     */
    private static function reason(array $reason): void {

        $tone = ($reason['tone'] ?? '') === 'warning' ? 'warning' : 'info';
        ?>
        <div class="notice notice-<?php echo esc_attr($tone); ?> inline">
            <p><strong><?php esc_html_e('Subscribe to continue.', 'fflmonkey-data-feed-for-woocommerce'); ?></strong> <?php echo esc_html((string) ($reason['text'] ?? '')); ?></p>
        </div>
        <?php
    }

    /**
     * The fields the plan form posts: the handler and its nonce.
     *
     * @return void
     */
    private static function checkoutFields(): void {

        ?>
                <input type="hidden" name="action" value="<?php echo esc_attr(RenewalCheckout::ACTION); ?>">
                <?php wp_nonce_field(RenewalCheckout::ACTION, '_wpnonce', false); ?>
        <?php
    }

    /**
     * The form the wait submits once the payment lands: this page again, which then draws the connected screens.
     *
     * @return void
     */
    private static function reopenForm(): void {

        ?>
    <form method="GET"
          action="<?php echo esc_url(admin_url('admin.php')); ?>"
          id="ffl-continue">
        <input type="hidden" name="page" value="<?php echo esc_attr(ConnectPage::SLUG); ?>">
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
