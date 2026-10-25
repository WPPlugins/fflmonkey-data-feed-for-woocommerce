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

namespace Fflmonkey\Feed\Boot;

use Fflmonkey\Feed\Admin\NoticeScreens;

/**
 * The notice a dormant plugin shows when WooCommerce is not active.
 */
final class WooCommerceMissingNotice {

    /**
     * Hooks the notice into the screens notices show on.
     *
     * @return void
     */
    public static function register(): void {

        add_action('current_screen', [self::class, 'attach']);
    }

    /**
     * Hooks the notice into `admin_notices` when the screen is one notices show on.
     *
     * @param mixed $screen The `WP_Screen` that `current_screen` passes.
     *
     * @return void
     */
    public static function attach($screen): void {

        if (!NoticeScreens::isNoticeScreen($screen)) {
            return;
        }

        add_action('admin_notices', [self::class, 'render']);
    }

    /**
     * Prints the notice.
     *
     * @return void
     */
    public static function render(): void {

        ?>
        <div class="notice notice-warning"><p><strong><?php esc_html_e('FFL Data Feed:', 'fflmonkey-data-feed-for-woocommerce'); ?></strong> <?php esc_html_e('WooCommerce is not active. Catalog sync is paused.', 'fflmonkey-data-feed-for-woocommerce'); ?></p></div>
        <?php
    }
}
