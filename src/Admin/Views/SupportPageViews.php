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

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The Support page's frame, and the Support button and menu row that lead to it.
 */
final class SupportPageViews {

    /**
     * Opens the page: the wrap, the hidden heading, the header and the notice anchor.
     *
     * @return void
     */
    public static function open(): void {

        ?>
        <div class="wrap ffl-admin ffl-support-page">
            <h1 class="screen-reader-text"><?php echo esc_html__('Support', 'fflmonkey-data-feed-for-woocommerce'); ?></h1>
            <?php self::header(); ?>
            <hr class="wp-header-end">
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
     * The Support button for a plugin screen's header, with the count of tickets waiting on the merchant.
     *
     * @param string $url The Support page's URL.
     * @param int $count Tickets waiting on the merchant's reply.
     *
     * @return string The button's markup, with nothing around it.
     */
    public static function button(string $url, int $count): string {

        ob_start();
        ?><a class="ffl-support-btn" href="<?php echo esc_url($url); ?>"<?php if ($count > 0) : ?> aria-label="<?php
            echo esc_attr(sprintf(
                /* translators: %d: number of tickets waiting on the merchant's reply. */
                _n('Support, %d ticket needs your reply', 'Support, %d tickets need your reply', $count, 'fflmonkey-data-feed-for-woocommerce'),
                $count
            ));
            ?>"<?php endif; ?>><svg class="ffl-support-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6M12 16.9v.1"/></svg><?php echo esc_html__('Support', 'fflmonkey-data-feed-for-woocommerce'); ?><?php if ($count > 0) : ?><span class="ffl-badge" aria-hidden="true"><?php echo esc_html((string) $count); ?></span><?php endif; ?></a><?php

            return (string) ob_get_clean();
    }

    /**
     * The sidebar row's title, with WordPress's own count bubble when tickets are waiting.
     *
     * @param int $count Tickets waiting on the merchant's reply.
     *
     * @return string The title's markup.
     */
    public static function menuTitle(int $count): string {

        ob_start();
        echo esc_html__('Support', 'fflmonkey-data-feed-for-woocommerce');

        if ($count > 0) {
            ?> <span class="awaiting-mod count-<?php echo (int) $count; ?>"><span class="pending-count"><?php echo (int) $count; ?></span></span><?php
        }

        return (string) ob_get_clean();
    }

    /**
     * The lockup, the separator and the page's name, adjacent.
     *
     * @return void
     */
    private static function header(): void {

        ?>
        <div class="ffl-head"><img class="ffl-lockup" src="<?php echo esc_url(plugins_url('assets/brand/fflmonkey-lockup-on-light.svg', PLUGIN_FILE)); ?>" alt="" width="177" height="36"><span class="ffl-sep" aria-hidden="true"></span><span class="ffl-head-title"><?php echo esc_html__('Support', 'fflmonkey-data-feed-for-woocommerce'); ?></span></div>
        <?php
    }
}
