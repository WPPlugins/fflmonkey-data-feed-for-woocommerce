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

use DateTimeZone;

/**
 * The store already served by a licence on another account: a copy of the backend's connect view.
 */
final class TakeoverView {

    /**
     * The store already on another licence (`takeover.blade.php`); its only exit is the plan picker.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function takeover(array $screen): void {

        $since = is_string($screen['held_since'] ?? null) ? strtotime($screen['held_since']) : false;

        ConnectView::open(['brand_right' => '']);
        ?>

    <div class="store">
        <span><?php esc_html_e('Connecting', 'fflmonkey-data-feed-for-woocommerce'); ?></span>
        <code><?php echo esc_html((string) $screen['store_label']); ?></code>
    </div>

    <div class="card">
        <div class="card__head">
            <h1><?php esc_html_e('This store is already connected to another account', 'fflmonkey-data-feed-for-woocommerce'); ?></h1>
            <p>
                <?php
                printf(
                    /* translators: 1: the product's name, 2: the store's domain, 3: the date the other licence started serving it. */
                    esc_html__('%1$s for %2$s is being served by a licence on a different FFL&nbsp;Plugin account since %3$s.', 'fflmonkey-data-feed-for-woocommerce'),
                    esc_html((string) $screen['product_label']),
                    '<code>' . esc_html((string) $screen['domain']) . '</code>',
                    esc_html($since !== false ? wp_date('D, M j, Y', $since, new DateTimeZone('UTC')) : '')
                );
        ?>
            </p>
        </div>

        <div class="card__body">

            <div class="notice notice-info inline">
                <p>
                    <b><?php esc_html_e('You can move it here.', 'fflmonkey-data-feed-for-woocommerce'); ?></b>
                    <?php esc_html_e('The account that controls the store decides where it is connected, so you do not need the other account&rsquo;s permission, but the store moves only once a subscription for it has been paid for.', 'fflmonkey-data-feed-for-woocommerce'); ?>
                </p>
            </div>

            <?php self::consequences(); ?>

            <p class="takeover__go">
                <a class="button button-primary button-block"
                   href="<?php echo esc_url(ConnectView::action('plan', ['license_id' => (string) $screen['license_id']])); ?>">
                    <?php esc_html_e('Continue: choose a plan', 'fflmonkey-data-feed-for-woocommerce'); ?>
                </a>
            </p>

            <p class="muted takeover__foot">
                <?php esc_html_e('Nothing has changed yet, and nothing will until a payment goes through.', 'fflmonkey-data-feed-for-woocommerce'); ?>
                <a class="link-button--icon" href="<?php echo esc_url(ConnectView::action('logout')); ?>"><?php SetupIcons::render('log-out', 'link-button__icon'); ?><span><?php esc_html_e('Sign out', 'fflmonkey-data-feed-for-woocommerce'); ?></span></a>
            </p>
        </div>
    </div>
        <?php
        ConnectView::close();
    }

    /**
     * What moves with the store, and what happens to the account it leaves.
     *
     * @return void
     */
    private static function consequences(): void {

        ?>
            <h2 class="takeover__h2"><?php esc_html_e('What comes with it', 'fflmonkey-data-feed-for-woocommerce'); ?></h2>
            <ul class="takeover__list takeover__list--keep">
                <li><?php esc_html_e('Your pricing rules', 'fflmonkey-data-feed-for-woocommerce'); ?></li>
                <li><?php esc_html_e('Your product restrictions', 'fflmonkey-data-feed-for-woocommerce'); ?></li>
                <li><?php esc_html_e('Which distributors you use, in the order you set', 'fflmonkey-data-feed-for-woocommerce'); ?></li>
                <li><?php esc_html_e('Any stock you entered by hand', 'fflmonkey-data-feed-for-woocommerce'); ?></li>
            </ul>
            <p class="muted takeover__note">
                <?php esc_html_e('Your products are not re-imported and nothing on the storefront is rebuilt: the catalogue already on this site keeps its place and simply starts being updated by this licence instead.', 'fflmonkey-data-feed-for-woocommerce'); ?>
            </p>

            <h2 class="takeover__h2"><?php esc_html_e('What happens to the other account', 'fflmonkey-data-feed-for-woocommerce'); ?></h2>
            <ul class="takeover__list takeover__list--lose">
                <li><?php esc_html_e('It stops serving this store immediately, and its access to it is revoked', 'fflmonkey-data-feed-for-woocommerce'); ?></li>
                <li><?php esc_html_e('Its widget keys for this store stop working: a live widget on the site will go quiet until you set one up here', 'fflmonkey-data-feed-for-woocommerce'); ?></li>
                <li>
                    <b><?php esc_html_e('Its subscription is not cancelled and keeps being charged.', 'fflmonkey-data-feed-for-woocommerce'); ?></b>
                    <?php esc_html_e('We do not cancel a subscription on somebody&rsquo;s behalf. If it is yours as well, cancel it from that account.', 'fflmonkey-data-feed-for-woocommerce'); ?>
                </li>
            </ul>
            <p class="muted takeover__note">
                <?php esc_html_e('Their order history, support cases and sync history stay with them. We email them to say the store has moved.', 'fflmonkey-data-feed-for-woocommerce'); ?>
            </p>

        <?php
    }
}
