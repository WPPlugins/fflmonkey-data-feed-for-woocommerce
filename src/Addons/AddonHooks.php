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

namespace Fflmonkey\Feed\Addons;

/**
 * The hooks Data Feed offers add-on plugins: a tab in the screens on Data Feed's page, and their versions in the `/plugin/token` request.
 */
final class AddonHooks {

    /** Action, fired as the screens mount on Data Feed's page, before the tabs filter: `array{route: string, dialog: string}`. */
    public const ENQUEUE_ACTION = 'fflmonkey_feed_portal_enqueue';

    /** Filter: the tabs the screens on Data Feed's page show, each `array{id, label, element, after?}`. */
    public const EXTRA_TABS_FILTER = 'fflmonkey_feed_portal_extra_tabs';

    /** Filter: each add-on's version by its name, sent as `addons` with `/plugin/token`. */
    public const VERSIONS_FILTER = 'fflmonkey_feed_token_addons';

    /**
     * Tells add-ons the screens are mounting on Data Feed's page, so they can enqueue their scripts.
     *
     * @param string $route The screen the page opens on, from `ffl_tab`, or '' for Home.
     * @param string $dialog The update dialog Data Feed opens on this load: `question`, `warning`, or '' for none.
     *
     * @return void
     */
    public static function announce(string $route, string $dialog): void {

        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- 'fflmonkey_feed_portal_enqueue'.
        do_action(self::ENQUEUE_ACTION, ['route' => $route, 'dialog' => $dialog]);
    }

    /**
     * The tabs add-ons give the screens on Data Feed's page.
     *
     * @return list<array{id: string, label: string, element: string, after?: string}> The tabs, as {@see ExtraTabs::narrow()} keeps them.
     */
    public static function extraTabs(): array {

        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- 'fflmonkey_feed_portal_extra_tabs'.
        return ExtraTabs::narrow(apply_filters(self::EXTRA_TABS_FILTER, []));
    }

    /**
     * The add-ons' versions for the `/plugin/token` request.
     *
     * @return array<string, string> Each version by the add-on's name, as {@see AddonVersions::narrow()} keeps them.
     */
    public static function versions(): array {

        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- 'fflmonkey_feed_token_addons'.
        return AddonVersions::narrow(apply_filters(self::VERSIONS_FILTER, []));
    }
}
