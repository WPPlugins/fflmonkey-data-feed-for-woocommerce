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
 * The account screens' shared pieces: the card's header row, the Google and Apple section and the grey foot band.
 */
final class AccountCardViews {

    /**
     * The header row: the screen's title, and the way to the other account screen.
     *
     * @param string $title The screen's title.
     * @param string $question The words before the link, such as "Have an account?".
     * @param string $linkText The link's words.
     * @param string $linkUrl Where the link goes.
     *
     * @return void
     */
    public static function head(string $title, string $question, string $linkText, string $linkUrl): void {

        ?>
        <div class="card__head">
            <h1><?php echo esc_html($title); ?></h1>
            <p class="card__switch"><?php echo esc_html($question); ?> <a href="<?php echo esc_url($linkUrl); ?>"><?php echo esc_html($linkText); ?></a></p>
        </div>
        <?php
    }

    /**
     * The "Continue with" section (`partials/social-signin.blade.php`); its script is in `assets/js/connect.js`.
     *
     * @param list<array{name:string, label:string, href:string}> $social The providers switched on, each with this plugin's link that starts it.
     * @param string $about The line under the section's heading.
     *
     * @return void
     */
    public static function social(array $social, string $about): void {

        $labels = array_map(static function (array $provider): string {

            return $provider['label'];
        }, $social);
        ?>
            <div class="section section--social">
                <h2><?php echo esc_html(implode(' ' . __('or', 'fflmonkey-data-feed-for-woocommerce') . ' ', $labels)); ?></h2>
                <p class="section__about"><?php echo esc_html($about); ?></p>
                <div class="social" data-ffl-social>
                    <?php foreach ($social as $provider) : ?>
                        <a class="button button-block button-social" href="<?php echo esc_url($provider['href']); ?>" target="_blank" rel="noopener" data-ffl-social-start><?php ProviderMarks::render($provider['name']); ?><span><?php
                            /* translators: %s: a sign-in provider, such as Google. */
                            echo esc_html(sprintf(__('Continue with %s', 'fflmonkey-data-feed-for-woocommerce'), $provider['label']));
                        ?></span></a>
                    <?php endforeach; ?>
                    <div class="notice notice-info inline social__waiting" data-ffl-social-waiting hidden>
                        <p><?php esc_html_e('Finish signing in in the window that just opened. This page carries on by itself once you have.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
                    </div>
                </div>
            </div>
        <?php
    }

    /**
     * The grey band at the card's foot, with the support address.
     *
     * @param string $question The words before the address, such as "Trouble signing in?".
     *
     * @return void
     */
    public static function foot(string $question): void {

        ?>
        <p class="card__foot card__foot--band"><?php echo esc_html($question); ?> <?php esc_html_e('Email', 'fflmonkey-data-feed-for-woocommerce'); ?> <a href="mailto:support@fflmonkey.com">support@fflmonkey.com</a>.</p>
        <?php
    }
}
