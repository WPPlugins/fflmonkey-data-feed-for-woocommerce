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

namespace Fflmonkey\Feed\Catalog\ImageLock;

/**
 * Where the image lock stands: its phase, the lock, the sealed key, and the one-time key while a run needs it.
 */
final class LockState {

    public const OPTION = 'fflmonkey_feed_image_lock';

    /**
     * The state.
     *
     * @return array<string,mixed>|null The state, or null when nothing is locked.
     */
    public function current(): ?array {

        $state = get_option(self::OPTION, null);

        return is_array($state) && is_string($state['phase'] ?? null) ? $state : null;
    }

    /**
     * Writes the state whole.
     *
     * @param array<string,mixed> $state The state.
     *
     * @return void
     */
    public function save(array $state): void {

        update_option(self::OPTION, $state, false);
    }

    /**
     * Forgets the state, the keys with it.
     *
     * @return void
     */
    public function clear(): void {

        delete_option(self::OPTION);
    }
}
