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
 * Sign in and the expired session: copies of the backend's connect views.
 */
final class AccountViews {

    /**
     * Sign in (`login.blade.php`).
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function login(array $screen): void {

        $social = (array) ($screen['social'] ?? []);

        ConnectView::open(['wide' => $social !== []]);
        ?>
    <div class="card card--sections">
        <?php AccountCardViews::head(__('Sign in', 'fflmonkey-data-feed-for-woocommerce'), __('New to FFL Monkey?', 'fflmonkey-data-feed-for-woocommerce'), __('Create an account', 'fflmonkey-data-feed-for-woocommerce'), ConnectView::page([SetupScreen::PARAM => 'register'])); ?>
        <div class="sections<?php echo $social === [] ? ' sections--single' : ''; ?>">
            <div class="section">
                <h2><?php esc_html_e('Email and password', 'fflmonkey-data-feed-for-woocommerce'); ?></h2>
                <p class="section__about"><?php esc_html_e('The address you signed up with.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>

                <?php if ((string) $screen['error'] !== '') : ?>
                    <div class="notice notice-error inline"><p><?php echo esc_html((string) $screen['error']); ?></p></div>
                <?php endif; ?>

                <form method="post" action="<?php echo esc_url(ConnectView::postUrl()); ?>">
                    <?php ConnectView::fields('login'); ?>
                    <div class="field">
                        <label for="email"><?php esc_html_e('Email', 'fflmonkey-data-feed-for-woocommerce'); ?></label>
                        <input id="email" name="email" type="email" required autocomplete="email"
                               value="<?php echo esc_attr((string) ($screen['old']['email'] ?? ($screen['person']['email'] ?? ''))); ?>">
                    </div>
                    <div class="field">
                        <div class="field__label">
                            <label for="password"><?php esc_html_e('Password', 'fflmonkey-data-feed-for-woocommerce'); ?></label>
                            <a href="<?php echo esc_url((string) $screen['forgot_url']); ?>" target="_blank" rel="noopener"><?php esc_html_e('Forgot password?', 'fflmonkey-data-feed-for-woocommerce'); ?></a>
                        </div>
                        <input id="password" name="password" type="password" required
                               autocomplete="current-password">
                    </div>
                    <button type="submit" class="button button-primary button-block"><?php esc_html_e('Sign in', 'fflmonkey-data-feed-for-woocommerce'); ?></button>
                </form>
            </div>
            <?php if ($social !== []) : ?>
                <?php AccountCardViews::social($social, __('If you signed up with one of them.', 'fflmonkey-data-feed-for-woocommerce')); ?>
            <?php endif; ?>
        </div>
        <?php AccountCardViews::foot(__('Trouble signing in?', 'fflmonkey-data-feed-for-woocommerce')); ?>
    </div>
        <?php
        ConnectView::close();
    }

    /**
     * The expired setup session (`expired.blade.php`) as the landed card; this page starts a new one when it loads again.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function expired(array $screen): void {

        ConnectView::open(['brand_right' => '', 'product' => true]);
        LandedCardView::open(LandedState::tone('setup_expired'), __('This setup link has expired', 'fflmonkey-data-feed-for-woocommerce'));
        ?>
            <p><?php esc_html_e("Start again from the FFL Monkey page in your store's admin.", 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
        LandedCardView::close();
        ConnectView::close();
    }
}
