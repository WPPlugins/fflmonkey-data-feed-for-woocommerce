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
 * The plan screen's order summary and the small print under its button.
 */
final class PlanSummaryView {

    /**
     * The order summary: the first charge after a trial, and what is due today, for the plan that starts chosen.
     *
     * The trial's lines are drawn whenever a plan carries a trial, and hidden while one that carries none is chosen.
     *
     * @param array<string,mixed> $menu The plans, from PlanMenu.
     * @param array<string,mixed> $chosen The plan that starts chosen.
     *
     * @return void
     */
    public static function lines(array $menu, array $chosen): void {

        $hasTrial    = (int) $chosen['trial_days'] > 0;
        $offersTrial = $menu['trial']['days'] > 0;
        ?>
            <h2 class="checkout__summary"><?php esc_html_e('Order summary', 'fflmonkey-data-feed-for-woocommerce'); ?></h2>
            <dl class="checkout__lines">
                <?php if ($offersTrial) : ?>
                    <div class="checkout__line--quiet" data-ffl-trial<?php if (!$hasTrial) : ?> hidden<?php endif; ?>>
                        <dt><?php echo esc_html(PlanWording::firstCharge(PlanWording::trialEnds($menu['trial']['ends']))); ?></dt>
                        <dd data-ffl-first><?php echo esc_html(ConnectView::money((int) $chosen['amount_cents'])); ?></dd>
                    </div>
                <?php endif; ?>
                <?php self::total($offersTrial, $hasTrial, self::dueToday($chosen)); ?>
            </dl>
        <?php
    }

    /**
     * The small print under the button: who takes the card, and what cancelling in the trial costs.
     *
     * @param array<string,mixed> $screen The plan screen's facts.
     * @param array<string,mixed> $chosen The plan that starts chosen.
     *
     * @return void
     */
    public static function fine(array $screen, array $chosen): void {

        ?>
            <p class="checkout__fine" data-ffl-fine><?php echo esc_html(self::fineText($screen, $chosen)); ?></p>
        <?php
    }

    /**
     * What a plan costs today: nothing while its trial runs, else its price.
     *
     * @param array<string,mixed> $plan A plan from PlanMenu.
     *
     * @return string The amount, as money.
     */
    public static function dueToday(array $plan): string {

        return ConnectView::money((int) $plan['trial_days'] > 0 ? 0 : (int) $plan['amount_cents']);
    }

    /**
     * What is due today, with a trial's "No charge today" beside it.
     *
     * @param bool $offersTrial Whether any plan starts with a free trial.
     * @param bool $hasTrial Whether the chosen plan does.
     * @param string $due What the chosen plan costs today, as money.
     *
     * @return void
     */
    private static function total(bool $offersTrial, bool $hasTrial, string $due): void {

        ?>
                <div class="checkout__total">
                    <dt>
                        <?php esc_html_e('Due today', 'fflmonkey-data-feed-for-woocommerce'); ?>
                        <?php if ($offersTrial) : ?>
                            <span class="checkout__pill" data-ffl-trial<?php if (!$hasTrial) : ?> hidden<?php endif; ?>><?php esc_html_e('No charge today', 'fflmonkey-data-feed-for-woocommerce'); ?></span>
                        <?php endif; ?>
                    </dt>
                    <dd data-ffl-due><?php echo esc_html($due); ?></dd>
                </div>
        <?php
    }

    /**
     * The small print's sentence for a plan.
     *
     * @param array<string,mixed> $screen The plan screen's facts.
     * @param array<string,mixed> $plan A plan from PlanMenu.
     *
     * @return string What the small print says.
     */
    public static function fineText(array $screen, array $plan): string {

        if ((int) $plan['trial_days'] <= 0) {
            return __('Stripe handles payment in a new tab; we never see your card.', 'fflmonkey-data-feed-for-woocommerce');
        }

        $trialEnds = PlanWording::trialEnds((string) $plan['trial_ends']);
        $opening   = !empty($screen['card_up_front'])
            ? __('Stripe takes your card now and charges nothing today.', 'fflmonkey-data-feed-for-woocommerce')
            : __("You won't be charged today.", 'fflmonkey-data-feed-for-woocommerce');

        if ($trialEnds === '') {
            return $opening . ' ' . __('Cancel before the trial ends and you pay nothing.', 'fflmonkey-data-feed-for-woocommerce');
        }

        /* translators: %s: the date the trial ends. */
        return $opening . ' ' . sprintf(__('Cancel before %s and you pay nothing.', 'fflmonkey-data-feed-for-woocommerce'), $trialEnds);
    }
}
