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

namespace Fflmonkey\Feed\Sync;

use Fflmonkey\Feed\Support\Cursor;

/**
 * The cursor of the newest licence state the store has applied, so an older licence event changes nothing.
 */
final class LicenseEventMark {

    public const OPTION = 'fflmonkey_feed_license_event_cursor';

    /**
     * Whether a licence event is no newer than the licence state already applied.
     *
     * @param string $cursor The event's cursor.
     *
     * @return bool True when the store already holds a licence state at least this new.
     */
    public function isStale(string $cursor): bool {

        return Cursor::isStale($cursor, $this->current());
    }

    /**
     * Raises the mark to a cursor; a lower or unusable one changes nothing.
     *
     * @param string $cursor The cursor the applied licence state is as new as.
     *
     * @return void
     */
    public function advance(string $cursor): void {

        if (!Cursor::isValid($cursor)) {
            return;
        }

        $current = $this->current();

        if ($current !== null && Cursor::compare($cursor, $current) <= 0) {
            return;
        }

        update_option(self::OPTION, Cursor::canonical($cursor), false);
    }

    /**
     * The mark.
     *
     * @return string|null The cursor, or null when no licence state was applied yet.
     */
    private function current(): ?string {

        $value = get_option(self::OPTION, '');

        return is_string($value) && Cursor::isValid($value) ? $value : null;
    }
}
