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

/**
 * Core's "WordPress X is available!" nag, taken off the plugin's own screens and left everywhere else.
 */
final class CoreUpdateNag {

    /** The priority core registers `update_nag` with; `remove_action` matches on it. */
    public const NAG_PRIORITY = 3;

    /**
     * Hooks the removal once the screen is known, before `admin_notices` fires.
     *
     * @return void
     */
    public static function register(): void {

        add_action('current_screen', [self::class, 'suppressOnOurScreens']);
    }

    /**
     * Removes the nag when the current page is one of ours.
     *
     * @return void
     */
    public static function suppressOnOurScreens(): void {

        if (!self::ownsPage(self::currentPage())) {
            return;
        }

        remove_action('admin_notices', 'update_nag', self::NAG_PRIORITY);
    }

    /**
     * Whether a `page` slug is one of ours: the parent slug exactly, or anything under `fflmonkey-`.
     *
     * @param string $page The `page` request variable.
     *
     * @return bool
     */
    public static function ownsPage(string $page): bool {

        return $page === SharedMenu::SLUG
            || str_starts_with($page, SharedMenu::SLUG . '-');
    }

    /**
     * The `page` slug WordPress routed to, as a key; an empty string when there is none or it is not a string.
     *
     * @return string
     */
    public static function currentPage(): string {

        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- reads which screen was routed to, acts on nothing.
        return isset($_GET['page']) && is_string($_GET['page']) ? sanitize_key(wp_unslash($_GET['page'])) : '';
    }
}
