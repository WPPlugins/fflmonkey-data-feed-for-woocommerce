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
 * Connect this store: where a refusal lands, with Try again and Sign out. A copy of the backend's `retry.blade.php`.
 */
final class RetryView {

    /**
     * Prints the screen: the store, what went wrong when something did, the button that connects it, and Sign out.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function retry(array $screen): void {

        $hasError = (string) $screen['error'] !== '';

        ConnectView::open(['brand_right' => (string) $screen['email']]);
        ?>
    <div class="card">
        <div class="card__head">
            <h1><?php echo esc_html($hasError ? __('This store could not be connected', 'fflmonkey-data-feed-for-woocommerce') : __('Connect this store', 'fflmonkey-data-feed-for-woocommerce')); ?></h1>
        </div>
        <div class="card__body">
            <div class="store">
                <span><?php esc_html_e('Connecting', 'fflmonkey-data-feed-for-woocommerce'); ?></span>
                <code><?php echo esc_html((string) $screen['store_label']); ?></code>
                <?php if ((string) $screen['website_name'] !== '') : ?>
                    <span>&middot; <?php echo esc_html((string) $screen['website_name']); ?></span>
                <?php endif; ?>
            </div>

            <?php if ($hasError) : ?>
                <div class="notice notice-error inline"><p><?php echo esc_html((string) $screen['error']); ?></p></div>
            <?php endif; ?>

            <div class="actions">
                <a class="button button-primary"
                   href="<?php echo esc_url(ConnectView::action('create', ['check' => '1'])); ?>"><?php echo esc_html($hasError ? __('Try again', 'fflmonkey-data-feed-for-woocommerce') : __('Continue', 'fflmonkey-data-feed-for-woocommerce')); ?></a>
            </div>
        </div>
        <div class="card__foot">
            <form method="post"
                  action="<?php echo esc_url(ConnectView::postUrl()); ?>">
                <?php ConnectView::fields('logout'); ?>
                <button type="submit" class="link-button link-button--icon"><?php SetupIcons::render('log-out', 'link-button__icon'); ?><span><?php esc_html_e('Sign out', 'fflmonkey-data-feed-for-woocommerce'); ?></span></button>
            </form>
        </div>
    </div>
        <?php
        ConnectView::close();
    }
}
