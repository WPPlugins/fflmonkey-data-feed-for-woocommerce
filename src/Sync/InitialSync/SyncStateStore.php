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

namespace Fflmonkey\Feed\Sync\InitialSync;

/**
 * Persists {@see SyncState} in a single WordPress option.
 *
 * One option rather than a table: the state is one small row that is read on
 * every admin poll and written once per page. It also means the WP-native
 * status panel can render with no network and no custom schema, which matters
 * precisely when the backend is unreachable, i.e. exactly when someone is
 * looking at that panel to find out why.
 *
 * Not autoloaded: it is written frequently and read only on the plugin's own
 * screens, so it has no business in every page load's option cache.
 */
final class SyncStateStore {

    public const OPTION = 'fflmonkey_feed_sync_state';

    /**
     * Read the state, deliberately past WordPress's in-process option cache.
     *
     * This option is the only channel through which Pause reaches a walk, and
     * the two sides are always different processes: the button runs in a web
     * request, the walk in an Action Scheduler worker. That worker handles many
     * pages in one process, and `get_option()` answers every call after the
     * first from a copy cached in memory, so the worker would keep reading the
     * value it saw when it started and never learn it had been paused.
     *
     * Observed live on the demo: Pause pressed at page 34, still running at
     * page 36. Nothing was wrong with the button, the state machine, or the
     * page runner's re-read; all three were correct and looking at a stale
     * copy.
     *
     * The cost is one indexed query per page: it is not autoloaded and it is
     * read once per page, not per request.
     */
    public function load(): SyncState {

        wp_cache_delete(self::OPTION, 'options');

        $raw = get_option(self::OPTION, []);

        return SyncState::fromArray(is_array($raw) ? $raw : []);
    }

    public function save(SyncState $state): SyncState {

        update_option(self::OPTION, $state->toArray(), false);

        return $state;
    }

    public function clear(): void {

        delete_option(self::OPTION);
    }
}
