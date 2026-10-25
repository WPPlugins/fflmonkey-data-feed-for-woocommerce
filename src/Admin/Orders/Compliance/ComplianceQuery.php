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

namespace Fflmonkey\Feed\Admin\Orders\Compliance;

/**
 * The question asked of `GET /license/{id}/compliance`: which catalog ids, which state, and the cache key the answer is kept under.
 */
final class ComplianceQuery {

    /** The most ids the backend takes in one request. */
    public const MAX_IDS = 100;

    /** The prefix every cached answer's key starts with. */
    private const KEY_PREFIX = 'fflmonkey_feed_compliance_';

    /** The codes the backend answers for: the 50 states and the District of Columbia. */
    private const STATES = [
        'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID',
        'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO',
        'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA',
        'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
    ];

    /**
     * The catalog ids to ask about: positive, once each, in ascending order.
     *
     * @param list<int|string> $ids The catalog ids, as stored.
     *
     * @return list<int> The ids.
     */
    public static function ids(array $ids): array {

        $clean = [];

        foreach ($ids as $id) {
            $number = (int) $id;

            if ($number > 0) {
                $clean[$number] = $number;
            }
        }

        ksort($clean);

        return array_values($clean);
    }

    /**
     * A state's two-letter code, upper case, when it is one of the 50 states or the District of Columbia.
     *
     * @param mixed $state The state as stored.
     *
     * @return string|null The code, or null for anything else.
     */
    public static function state($state): ?string {

        if (!is_string($state)) {
            return null;
        }

        $code = strtoupper(trim($state));

        return in_array($code, self::STATES, true) ? $code : null;
    }

    /**
     * The key one answer is cached under: the same ids and state share it, whichever order or cart asks.
     *
     * @param list<int> $ids The ids, as ids() gives them.
     * @param string $state The state.
     *
     * @return string The key, short enough for a transient name.
     */
    public static function cacheKey(array $ids, string $state): string {

        return self::KEY_PREFIX . md5($state . ':' . implode(',', $ids));
    }
}
