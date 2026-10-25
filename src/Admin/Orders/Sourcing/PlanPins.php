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

namespace Fflmonkey\Feed\Admin\Orders\Sourcing;

/**
 * The distributor the shop manager chose for each line, narrowed from the browser's form. Pure.
 */
final class PlanPins {

    /** A distributor's slug, as the backend names it. */
    private const SLUG_PATTERN = '/^[a-z0-9_-]{1,64}$/';

    /**
     * The pins for the order's own lines, each a well-formed slug.
     *
     * @param mixed $submitted The submitted pins: the slug by line key.
     * @param list<string> $lineKeys The keys of the order's catalogue lines.
     *
     * @return array<string,string> The slug by line key; empty when nothing usable was sent.
     */
    public static function narrow($submitted, array $lineKeys): array {

        if (!is_array($submitted)) {
            return [];
        }

        $pins = [];

        foreach ($submitted as $lineKey => $slug) {
            $key = (string) $lineKey;

            if (!in_array($key, $lineKeys, true) || !is_string($slug) || preg_match(self::SLUG_PATTERN, $slug) !== 1) {
                continue;
            }

            $pins[$key] = $slug;
        }

        return $pins;
    }

    /**
     * The pins as the request body sends them.
     *
     * @param array<string,string> $pins The slug by line key.
     *
     * @return list<array{line: string, distributor: string}> The pins.
     */
    public static function forRequest(array $pins): array {

        $body = [];

        foreach ($pins as $lineKey => $slug) {
            $body[] = ['line' => (string) $lineKey, 'distributor' => $slug];
        }

        return $body;
    }
}
