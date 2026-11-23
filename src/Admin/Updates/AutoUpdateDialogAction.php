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

namespace Fflmonkey\Feed\Admin\Updates;

/**
 * Continue on the automatic updates dialog: applies the answer, then returns to the page.
 */
final class AutoUpdateDialogAction {

    /** The admin-post action the dialog's form posts, and its nonce action. */
    public const ACTION = 'fflmonkey_feed_auto_updates';

    /**
     * Hooks the handler into admin-post.
     *
     * @return void
     */
    public function register(): void {

        add_action('admin_post_' . self::ACTION, [$this, 'handle']);
    }

    /**
     * Applies the posted answer for a user who may update plugins, then redirects back.
     *
     * @return void Redirects and exits; dies when refused.
     */
    public function handle(): void {

        if (!current_user_can('update_plugins')) {
            wp_die(esc_html__('Insufficient permissions.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        check_admin_referer(self::ACTION);

        $isTicked = isset($_POST[AutoUpdatePrompt::FIELD]) && sanitize_key(wp_unslash($_POST[AutoUpdatePrompt::FIELD])) === '1';

        (new AutoUpdatePrompt())->answer($isTicked);

        wp_safe_redirect(DialogReturn::address());
        exit;
    }
}
