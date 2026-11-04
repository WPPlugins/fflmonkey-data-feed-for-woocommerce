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
 * The fields of a stored sync state, each read from the option's array with its default so a corrupt option never fatals.
 */
final class SyncStateFields {

    /**
     * The status, when it is one of the five; `idle` otherwise.
     *
     * @param array<string,mixed> $raw The stored array.
     *
     * @return string The status.
     */
    public static function status(array $raw): string {

        $status = is_string($raw['status'] ?? null) ? $raw['status'] : SyncState::IDLE;

        $known = [SyncState::IDLE, SyncState::RUNNING, SyncState::PAUSED, SyncState::COMPLETE, SyncState::FAILED];

        return in_array($status, $known, true) ? $status : SyncState::IDLE;
    }

    /**
     * A non-negative integer field.
     *
     * @param array<string,mixed> $raw The stored array.
     * @param string $key The field name.
     *
     * @return int The value cast to an int and floored at 0; 0 when absent.
     */
    public static function count(array $raw, string $key): int {

        return max(0, (int) ($raw[$key] ?? 0));
    }

    /**
     * Products per page.
     *
     * @param array<string,mixed> $raw The stored array.
     *
     * @return int The stored size from 1 to a full page; a full page when it is absent or out of range.
     */
    public static function pageSize(array $raw): int {

        $pageSize = self::count($raw, 'page_size');

        return $pageSize >= 1 && $pageSize <= SyncState::FULL_PAGE ? $pageSize : SyncState::FULL_PAGE;
    }

    /**
     * An optional text field.
     *
     * @param array<string,mixed> $raw The stored array.
     * @param string $key The field name.
     *
     * @return string|null The string, an int as its digits, or null when absent, empty or another type.
     */
    public static function text(array $raw, string $key): ?string {

        $value = $raw[$key] ?? null;

        if (is_int($value)) {
            return (string) $value;
        }

        return is_string($value) && $value !== '' ? $value : null;
    }
}
