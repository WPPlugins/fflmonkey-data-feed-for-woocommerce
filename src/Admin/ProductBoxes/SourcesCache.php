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

namespace Fflmonkey\Feed\Admin\ProductBoxes;

/**
 * The backend's last answer about a product's sources, kept for five minutes in a transient.
 */
final class SourcesCache {

    public const PREFIX = 'fflmonkey_feed_sources_';

    public const TTL_SECONDS = 300;

    /**
     * The kept answer for a product.
     *
     * @param string $canonicalId The product's canonical id.
     *
     * @return array<string,mixed>|null The answer, or null when none is kept.
     */
    public static function get(string $canonicalId): ?array {

        $answer = get_transient(self::key($canonicalId));

        return is_array($answer) ? $answer : null;
    }

    /**
     * Keeps an answer for a product.
     *
     * @param string $canonicalId The product's canonical id.
     * @param array<string,mixed> $answer The decoded answer.
     *
     * @return void
     */
    public static function put(string $canonicalId, array $answer): void {

        set_transient(self::key($canonicalId), $answer, self::TTL_SECONDS);
    }

    /**
     * The transient's name.
     *
     * @param string $canonicalId The product's canonical id.
     *
     * @return string The name.
     */
    private static function key(string $canonicalId): string {

        return self::PREFIX . preg_replace('/[^0-9]/', '', $canonicalId);
    }
}
