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
 * The plan screen's right half: the plans to choose from, the order summary, and the button.
 */
final class PlanChoiceView {

    /**
     * Prints the half.
     *
     * @param array<string,mixed> $screen The plan screen's facts; `chosen_plan`, when set, is the plan that starts chosen.
     * @param array<string,mixed> $menu The plans, from PlanMenu.
     *
     * @return void
     */
    public static function render(array $screen, array $menu): void {

        $chosen = PlanMenu::chosen($menu, (string) ($screen['chosen_plan'] ?? ''));
        ?>
        <div class="checkout__pay">
            <fieldset class="checkout__options">
                <?php self::legend(count($menu['ordered']) > 1, $menu['trial']); ?>
                <?php
                foreach ($menu['ordered'] as $plan) {
                    self::option($screen, $plan, $menu, $plan['slug'] === $chosen['slug']);
                }
        ?>
            </fieldset>

            <?php PlanSummaryView::lines($menu, $chosen); ?>

            <button type="submit" class="button button-primary checkout__go">
                <span data-ffl-button><?php echo esc_html(PlanWording::buttonLabel($chosen['interval'] === 'year', (int) $chosen['trial_days'])); ?></span>
                <?php SetupIcons::render('arrow', 'checkout__go-arrow'); ?>
            </button>

            <?php PlanSummaryView::fine($screen, $chosen); ?>

            <?php self::back($screen); ?>
        </div>
        <?php
    }

    /**
     * The link under the small print: Sign out of setup, or, for a store already connected, its account's invoices and licences.
     *
     * @param array<string,mixed> $screen What the screen shows; `account_url`, when set, is the account's page.
     *
     * @return void
     */
    private static function back(array $screen): void {

        $accountUrl = isset($screen['account_url']) && is_string($screen['account_url']) ? $screen['account_url'] : '';

        if ($accountUrl !== '') {
            ?>
            <p class="checkout__back">
                <a class="link-button--icon" href="<?php echo esc_url($accountUrl); ?>" target="_blank" rel="noopener noreferrer"><?php SetupIcons::render('external-link', 'link-button__icon'); ?><span><?php esc_html_e('Invoices and other licences', 'fflmonkey-data-feed-for-woocommerce'); ?></span></a>
            </p>
            <?php

            return;
        }
        ?>
            <p class="checkout__back">
                <a class="link-button--icon" href="<?php echo esc_url(ConnectView::action('logout')); ?>"><?php SetupIcons::render('log-out', 'link-button__icon'); ?><span><?php esc_html_e('Sign out', 'fflmonkey-data-feed-for-woocommerce'); ?></span></a>
            </p>
        <?php
    }

    /**
     * The choice's heading, with the free trial beside it.
     *
     * @param bool $hasChoice Whether there is more than one plan.
     * @param array{days:int, ends:string, on_every_plan:bool} $trial The free trial, from PlanMenu.
     *
     * @return void
     */
    private static function legend(bool $hasChoice, array $trial): void {

        ?>
                <legend>
                    <span class="checkout__heading"><?php echo esc_html($hasChoice ? __('Choose your plan', 'fflmonkey-data-feed-for-woocommerce') : __('Your plan', 'fflmonkey-data-feed-for-woocommerce')); ?></span>
                    <?php if ($trial['days'] > 0) : ?>
                        <span class="checkout__pill"><?php echo esc_html($trial['on_every_plan'] ? PlanWording::trialIncluded($trial['days']) : PlanWording::trialOnYearly($trial['days'])); ?></span>
                    <?php endif; ?>
                </legend>
        <?php
    }

    /**
     * One plan to choose, carrying what the order summary and the button show when it is chosen.
     *
     * @param array<string,mixed> $screen The plan screen's facts.
     * @param array<string,mixed> $plan The plan.
     * @param array<string,mixed> $menu The plans, from PlanMenu.
     * @param bool $isChosen Whether it starts chosen.
     *
     * @return void
     */
    private static function option(array $screen, array $plan, array $menu, bool $isChosen): void {

        $isYear    = $plan['interval'] === 'year';
        $isBest    = $plan['slug'] === $menu['best_slug'];
        $trialDays = (int) $plan['trial_days'];
        ?>
                <label class="checkout__option">
                    <input type="radio" name="plan" value="<?php echo esc_attr((string) $plan['slug']); ?>"<?php checked($isChosen); ?>
                           data-first="<?php echo esc_attr(ConnectView::money((int) $plan['amount_cents'])); ?>"
                           data-due="<?php echo esc_attr(PlanSummaryView::dueToday($plan)); ?>"
                           data-trial="<?php echo esc_attr($trialDays > 0 ? '1' : '0'); ?>"
                           data-button="<?php echo esc_attr(PlanWording::buttonLabel($isYear, $trialDays)); ?>"
                           data-fine="<?php echo esc_attr(PlanSummaryView::fineText($screen, $plan)); ?>">
                    <span class="checkout__option-text">
                        <span class="checkout__option-name">
                            <?php echo esc_html(PlanWording::name($isYear)); ?>
                            <?php if ($isBest) : ?>
                                <span class="checkout__badge"><?php echo esc_html(PlanWording::badge($plan, $menu['monthly'])); ?></span>
                            <?php endif; ?>
                        </span>
                        <span class="checkout__option-note">
                            <?php echo esc_html(PlanWording::optionNote($plan, $trialDays > 0)); ?>
                            <?php if (PlanWording::monthsFreeNote($plan, $menu['monthly']) !== '') : ?>
                                <span class="checkout__option-free"><?php echo esc_html(PlanWording::monthsFreeNote($plan, $menu['monthly'])); ?></span>
                            <?php endif; ?>
                            <?php if (PlanWording::trialRefused($plan) !== '') : ?>
                                <br><?php echo esc_html(PlanWording::trialRefused($plan)); ?>
                            <?php endif; ?>
                        </span>
                    </span>
                    <span class="checkout__option-price">
                        <strong><?php echo esc_html(ConnectView::money(PlanWording::perMonthCents($plan))); ?></strong>
                        <span><?php echo esc_html(PlanWording::perMonthUnit($isYear)); ?></span>
                    </span>
                </label>
        <?php
    }
}
