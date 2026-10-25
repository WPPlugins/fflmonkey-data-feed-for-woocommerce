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

namespace Fflmonkey\Feed\Admin\ProductBoxes\History;

/**
 * The backend's last answer for each page of a product's history, kept five minutes in a transient.
 */
final class HistoryCache {

    public const PREFIX = 'fflmonkey_feed_history_';

    public const TTL_SECONDS = 300;

    /**
     * The kept answer for one page.
     *
     * @param string $canonicalId The product's canonical id.
     * @param int $page The page.
     *
     * @return array<string,mixed>|null The answer, or null when none is kept.
     */
    public static function get(string $canonicalId, int $page): ?array {

        $answer = get_transient(self::key($canonicalId, $page));

        return is_array($answer) ? $answer : null;
    }

    /**
     * Keeps the answer for one page.
     *
     * @param string $canonicalId The product's canonical id.
     * @param int $page The page.
     * @param array<string,mixed> $answer The decoded answer.
     *
     * @return void
     */
    public static function put(string $canonicalId, int $page, array $answer): void {

        set_transient(self::key($canonicalId, $page), $answer, self::TTL_SECONDS);
    }

    /**
     * The transient's name.
     *
     * @param string $canonicalId The product's canonical id.
     * @param int $page The page.
     *
     * @return string The name.
     */
    private static function key(string $canonicalId, int $page): string {

        return self::PREFIX . preg_replace('/[^0-9]/', '', $canonicalId) . '_' . $page;
    }
}
