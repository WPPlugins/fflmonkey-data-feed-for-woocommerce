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

namespace Fflmonkey\Feed\Catalog\StoreCategories;

use ActionScheduler_Store;
use Fflmonkey\Feed\Support\Settings;

/**
 * One report a minute after the store's categories change, however many changed.
 */
final class ReportSchedule {

    public const HOOK = 'fflmonkey_feed_report_store_categories';

    public const GROUP = 'fflmonkey-feed';

    public const DEBOUNCE_SECONDS = 60;

    /** Fired for any `product_cat` term, on every request: the REST API, WP-CLI and imports included. */
    private const TERM_HOOKS = ['created_product_cat', 'edited_product_cat', 'delete_product_cat'];

    /**
     * Asks for a report a minute from now, unless one is already pending.
     *
     * Pending only, never running: a running report may have read the taxonomy before this change.
     *
     * @return void
     */
    public static function scheduleSoon(): void {

        if (!function_exists('as_schedule_single_action') || !function_exists('as_get_scheduled_actions')) {
            return;
        }

        if (!(new Settings())->canCallBackend()) {
            return;
        }

        if (self::isPending()) {
            return;
        }

        as_schedule_single_action(time() + self::DEBOUNCE_SECONDS, self::HOOK, [], self::GROUP);
    }

    /**
     * Runs the callback on every change to a `product_cat` term.
     *
     * @param callable $callback What to run, with no arguments.
     *
     * @return void
     */
    public static function onTermChange(callable $callback): void {

        foreach (self::TERM_HOOKS as $hook) {
            add_action($hook, $callback, 10, 0);
        }
    }

    /**
     * Whether a report is waiting to run.
     *
     * @return bool True when a pending action carries the hook.
     */
    private static function isPending(): bool {

        $pending = as_get_scheduled_actions([
            'hook'     => self::HOOK,
            'group'    => self::GROUP,
            'status'   => ActionScheduler_Store::STATUS_PENDING,
            'per_page' => 1,
        ], 'ids');

        return is_array($pending) && $pending !== [];
    }
}
