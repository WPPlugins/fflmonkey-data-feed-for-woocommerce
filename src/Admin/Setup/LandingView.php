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
 * The door: one headline over the product wall, the way in, the terms, what connecting shares, and the distributors' logos.
 */
final class LandingView {

    /**
     * The door, from the backend's door facts: the free days, the guarantee, the distributors and the wall.
     *
     * The free days are the most any store gets, not this store's: the facts are public and say nothing about the
     * store, and a store that has had the plugin before gets no trial. So the door offers them to new stores, and the
     * plan screen, which asks about this store, states its own.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function landing(array $screen): void {

        $trialDays = (int) $screen['trial_days'];

        ConnectView::open(['wide' => true, 'wrap' => 'wrap--door', 'brand_right' => '', 'wall' => $screen['wall']]);
        ?>
    <section class="door">
        <?php if ((string) $screen['error'] !== '') : ?>
            <div class="notice notice-error inline"><p><?php echo esc_html((string) $screen['error']); ?></p></div>
        <?php endif; ?>
        <h1 class="door__title">
            <?php
            /* translators: The door's headline, before the part in the accent colour. */
            esc_html_e('Live distributor inventory', 'fflmonkey-data-feed-for-woocommerce');
        ?>
            <em><?php
            /* translators: The door's headline, the part in the accent colour. */
            esc_html_e('for your website', 'fflmonkey-data-feed-for-woocommerce');
        ?></em>
        </h1>
        <p class="door__lead"><?php esc_html_e('Connect your distributor accounts. Data Feed imports their products at your prices and keeps price and stock current.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php self::ways(!empty($screen['asks_auto_updates'])); ?>
        <p class="door__terms"><?php SetupIcons::render('shield', 'door__terms-icon'); ?><span><?php echo esc_html(self::terms($trialDays, (int) $screen['guarantee_days'])); ?></span></p>
        <p class="door__health"><?php esc_html_e('Connecting also shares Data Feed\'s health with FFL Monkey: whether its scheduled tasks run, and its errors. Never customer, order or personal data. You can turn it off in Settings.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
    </section>

    <?php self::strip((array) $screen['distributors']); ?>
        <?php
        ConnectView::close();
    }

    /**
     * The two ways in, create an account or sign in, posted with the automatic updates box when it is asked.
     *
     * @param bool $asksAutoUpdates Whether to show the automatic updates box.
     *
     * @return void
     */
    private static function ways(bool $asksAutoUpdates): void {

        ?>
        <form method="post" action="<?php echo esc_url(ConnectView::postUrl()); ?>">
            <?php ConnectView::fields(Door::STEP); ?>
            <div class="door__ways">
                <button type="submit" class="button button-primary door__start" name="<?php echo esc_attr(Door::WAY_FIELD); ?>" value="register">
                    <span><?php esc_html_e('Create an account', 'fflmonkey-data-feed-for-woocommerce'); ?></span>
                    <?php SetupIcons::render('arrow', 'door__arrow'); ?>
                </button>
                <button type="submit" class="button door__signin" name="<?php echo esc_attr(Door::WAY_FIELD); ?>" value="login"><?php esc_html_e('I already have an account', 'fflmonkey-data-feed-for-woocommerce'); ?></button>
            </div>
            <?php
            if ($asksAutoUpdates) {
                self::autoUpdates();
            }
        ?>
        </form>
        <?php
    }

    /**
     * The automatic updates box, ticked.
     *
     * @return void
     */
    private static function autoUpdates(): void {

        ?>
            <label class="check door__updates"><input type="checkbox" name="<?php echo esc_attr(Door::AUTO_UPDATES_FIELD); ?>" value="1" checked><span><strong><?php esc_html_e('Keep Data Feed up to date automatically', 'fflmonkey-data-feed-for-woocommerce'); ?></strong> <?php esc_html_e('(recommended)', 'fflmonkey-data-feed-for-woocommerce'); ?><span class="door__updates-help"><?php esc_html_e('New releases install by themselves. You can turn this off on the Plugins page.', 'fflmonkey-data-feed-for-woocommerce'); ?></span></span></label>
        <?php
    }

    /**
     * The distributors' logos along the bottom, and where to ask for help.
     *
     * @param array<int,mixed> $distributors The distributors FFL Monkey sent, each with a name and a logo.
     *
     * @return void
     */
    private static function strip(array $distributors): void {

        ?>
    <div class="door__strip">
        <?php if ($distributors !== []) : ?>
            <span class="door__strip-label"><?php esc_html_e('Imports from', 'fflmonkey-data-feed-for-woocommerce'); ?></span>
            <ul class="door__logos">
                <?php foreach ($distributors as $distributor) : ?>
                    <li><img src="<?php echo esc_url((string) $distributor['logo']); ?>" alt="<?php echo esc_attr((string) $distributor['name']); ?>" width="500" height="300" loading="lazy" decoding="async"></li>
                <?php endforeach; ?>
            </ul>
        <?php endif; ?>
        <p class="door__support"><?php esc_html_e('Questions?', 'fflmonkey-data-feed-for-woocommerce'); ?> <a href="mailto:support@fflmonkey.com">support@fflmonkey.com</a></p>
    </div>
        <?php
    }

    /**
     * The terms in one line: the free days for a new store on the yearly plan and the guarantee when there are any, and cancelling.
     *
     * @param int $trialDays The free trial's length for a new store, or 0.
     * @param int $guaranteeDays The money-back guarantee's length, or 0.
     *
     * @return string The line, its parts joined by middle dots.
     */
    private static function terms(int $trialDays, int $guaranteeDays): string {

        $parts = [];

        if ($trialDays > 0) {
            /* translators: %d: the number of days the free trial lasts. */
            $parts[] = sprintf(_n('New websites get a %d-day free trial on the yearly plan', 'New websites get a %d-day free trial on the yearly plan', $trialDays, 'fflmonkey-data-feed-for-woocommerce'), $trialDays);
        }

        if ($guaranteeDays > 0) {
            /* translators: %d: the number of days the money-back guarantee lasts. */
            $parts[] = sprintf(_n('%d-day money-back guarantee', '%d-day money-back guarantee', $guaranteeDays, 'fflmonkey-data-feed-for-woocommerce'), $guaranteeDays);
        }

        $parts[] = __('Cancel any time', 'fflmonkey-data-feed-for-woocommerce');

        return implode(' · ', $parts);
    }
}
