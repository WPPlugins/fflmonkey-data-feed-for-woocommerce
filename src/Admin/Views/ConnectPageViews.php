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

namespace Fflmonkey\Feed\Admin\Views;

use Fflmonkey\Feed\Admin\ConnectPage;
use Fflmonkey\Feed\Admin\SupportPage;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The Data Feed page's frame.
 */
final class ConnectPageViews {

    /**
     * Opens the page: the wrap, the hidden heading, the header, the notice anchor and the notice slots.
     *
     * @param string $notice A notice carried in the URL by this page's own redirect, or an empty string.
     *
     * @return void
     */
    public static function open(string $notice): void {

        ?>
        <div class="wrap ffl-admin">
            <h1 class="screen-reader-text">FFL Data Feed</h1>
            <?php self::header(); ?>
            <hr class="wp-header-end">
            <?php if ($notice !== '') : ?>
                <div class="notice notice-info is-dismissible"><p><?php echo esc_html($notice); ?></p></div>
            <?php endif; ?>
            <div id="<?php echo esc_attr(ConnectPage::NOTICE_ID); ?>"></div>
        <?php
    }

    /**
     * Closes the page's wrap.
     *
     * @return void
     */
    public static function close(): void {

        ?>
        </div>
        <?php
    }

    /**
     * The lockup, the product's name, the tour's link, which the screens reveal once they can start it, and the Support button.
     *
     * @return void
     */
    public static function header(): void {

        ?>
        <div class="ffl-head">
            <img class="ffl-lockup" src="<?php echo esc_url(plugins_url('assets/brand/fflmonkey-lockup-on-light.svg', PLUGIN_FILE)); ?>" alt="" width="177" height="36">
            <span class="ffl-sep" aria-hidden="true"></span>
            <span class="ffl-head-title"><?php echo esc_html__('Data Feed', 'fflmonkey-data-feed-for-woocommerce'); ?></span>
            <a class="ffl-tour-link" href="<?php echo esc_url(add_query_arg('ffl_tour', '1', admin_url('admin.php?page=' . ConnectPage::SLUG))); ?>" data-fflmonkey-tour hidden><?php echo esc_html__('Take the tour', 'fflmonkey-data-feed-for-woocommerce'); ?></a>
            <?php echo SupportPage::button(); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.?>
        </div>
        <?php
    }
}
