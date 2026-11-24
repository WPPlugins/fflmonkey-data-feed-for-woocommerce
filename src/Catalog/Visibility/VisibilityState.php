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

namespace Fflmonkey\Feed\Catalog\Visibility;

/**
 * Where the catalog visibility stands: the phase, the stop, the counts and the term counts' cursor, in one option.
 */
final class VisibilityState {

    /** `{phase, stop, hidden, started_at, settled_at, counts_due, counts_after}`. */
    public const OPTION = 'fflmonkey_feed_catalog_visibility';

    /**
     * The stored state.
     *
     * @return array<string,mixed>|null The state, or null when none is stored.
     */
    public function current(): ?array {

        wp_cache_delete(self::OPTION, 'options');

        $state = get_option(self::OPTION, null);

        return is_array($state) && $state !== [] ? $state : null;
    }

    /**
     * Stores the state.
     *
     * @param array<string,mixed> $state The state.
     *
     * @return void
     */
    public function save(array $state): void {

        update_option(self::OPTION, $state, false);
    }
}
