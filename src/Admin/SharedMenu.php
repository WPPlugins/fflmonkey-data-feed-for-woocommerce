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

namespace Fflmonkey\Feed\Admin;

use Fflmonkey\Feed\Admin\Views\SharedMenuViews;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The one `FFLMonkey.com` menu both plugins hang off, registered by whichever plugin runs first.
 */
final class SharedMenu {

    /** Shared verbatim with the checkout plugin. */
    public const SLUG = 'fflmonkey';

    /** Each plugin adds its landing page's slug here, keyed by menu position. */
    public const LANDINGS_FILTER = 'fflmonkey_admin_landing_slugs';

    /** Ahead of every page's own registration: WordPress drops a submenu whose parent does not exist yet. */
    public const MENU_PRIORITY = 8;

    /**
     * Hooks the menu's registration and the removal of the duplicate row WordPress adds.
     *
     * @return void
     */
    public static function register(): void {

        add_action('admin_menu', [self::class, 'addMenu'], self::MENU_PRIORITY);
        add_action('admin_menu', [self::class, 'removeDuplicateFirstItem'], 999);
    }

    /**
     * Adds the parent row, unless the sibling plugin already did this request.
     *
     * @return void
     */
    public static function addMenu(): void {

        if (isset($GLOBALS['admin_page_hooks'][self::SLUG])) {
            return;
        }

        add_menu_page(
            'FFLMonkey.com',
            'FFLMonkey.com',
            'manage_woocommerce',
            self::SLUG,
            [self::class, 'render'],
            self::icon(),
            56
        );

        // Hooked by the plugin that added the menu, so the rule is added once.
        add_action('admin_enqueue_scripts', [self::class, 'iconStyle']);
    }

    /**
     * Sizes the menu icon to its slot and lifts core's dimming off it.
     *
     * @return void
     */
    public static function iconStyle(): void {

        wp_add_inline_style(
            'admin-menu',
            sprintf(
                '#adminmenu .toplevel_page_%s .wp-menu-image img{width:20px;height:20px;opacity:1}',
                sanitize_html_class(self::SLUG)
            )
        );
    }

    /**
     * Drops the row WordPress mirrors the parent into.
     *
     * @return void
     */
    public static function removeDuplicateFirstItem(): void {

        remove_submenu_page(self::SLUG, self::SLUG);
    }

    /**
     * The parent row's page: forwards to the first product's landing page, or says there is none.
     *
     * @return void
     */
    public static function render(): void {

        if (!current_user_can('manage_woocommerce')) {
            wp_die(esc_html__('Insufficient permissions.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        $slug = self::firstLanding();

        if ($slug !== '') {
            wp_safe_redirect(admin_url('admin.php?page=' . rawurlencode($slug)));
            exit;
        }

        SharedMenuViews::noProductPages();
    }

    /**
     * The landing page slug at the lowest menu position.
     *
     * @return string The slug, or an empty string when no product registered one.
     */
    private static function firstLanding(): string {

        /** @var array<int, string> $landings */
        $landings = (array) apply_filters(self::LANDINGS_FILTER, []); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- 'fflmonkey_admin_landing_slugs', the same in both plugins.
        ksort($landings);

        return (string) (reset($landings) ?: '');
    }

    /**
     * The sidebar icon: the brand's badge at 40px, a URL rather than a data URI.
     *
     * @return string
     */
    private static function icon(): string {

        return plugins_url('assets/brand/fflmonkey-badge-40.png', PLUGIN_FILE);
    }
}
