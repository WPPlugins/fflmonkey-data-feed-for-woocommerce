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

namespace Fflmonkey\Feed\Support;

/**
 * The webhook signature: HMAC-SHA256 over "{timestamp}.{raw body}", compared in constant time, any of a list of secrets.
 */
final class Signature {

    /** Seconds a timestamp may differ from now, in either direction. */
    public const DEFAULT_SKEW_TOLERANCE = 300;

    private const PREFIX = 'sha256=';

    /**
     * The signature header value for a body.
     *
     * @param string $timestamp The X-FFL-Timestamp header value.
     * @param string $rawBody The request body, before any decoding.
     * @param string $secret The signing secret.
     *
     * @return string "sha256=" followed by the hex digest.
     */
    public static function compute(string $timestamp, string $rawBody, string $secret): string {

        return self::PREFIX . hash_hmac('sha256', $timestamp . '.' . $rawBody, $secret);
    }

    /**
     * Whether the header is the signature of the body under any of the candidate secrets.
     *
     * @param string|null $header The X-FFL-Signature header value.
     * @param string|null $timestamp The X-FFL-Timestamp header value.
     * @param string $rawBody The request body, before any decoding.
     * @param list<string> $secrets The current secret first, then the previous one during rotation.
     *
     * @return bool True when one non-empty secret signs the body; false otherwise, and always for a missing header or timestamp.
     */
    public static function verify(
        ?string $header,
        ?string $timestamp,
        string $rawBody,
        array $secrets
    ): bool {

        if ($header === null || $timestamp === null || $header === '' || $timestamp === '') {
            return false;
        }

        $isMatched = false;

        foreach ($secrets as $secret) {
            if (!is_string($secret) || $secret === '') {
                continue;
            }

            // Every candidate is checked, so the time taken does not say which secret matched.
            $isMatched = hash_equals(self::compute($timestamp, $rawBody, $secret), $header) || $isMatched;
        }

        return $isMatched;
    }

    /**
     * Whether the timestamp is within tolerance of now.
     *
     * @param mixed $timestamp The header value: an int or a string of digits.
     * @param int $now The current Unix time.
     * @param int $tolerance The allowed difference in seconds, either way.
     *
     * @return bool True when within tolerance; false outside it, and for anything not an integer.
     */
    public static function timestampWithinSkew(
        $timestamp,
        int $now,
        int $tolerance = self::DEFAULT_SKEW_TOLERANCE
    ): bool {

        $timestampUnix = self::integerTimestamp($timestamp);

        if ($timestampUnix === null) {
            return false;
        }

        return abs($now - $timestampUnix) <= $tolerance;
    }

    /**
     * The timestamp as an integer, or null when it is not one.
     *
     * @param mixed $timestamp The header value.
     *
     * @return int|null The Unix time, or null for anything not an int or a string of digits.
     */
    private static function integerTimestamp($timestamp): ?int {

        if (is_int($timestamp)) {
            return $timestamp;
        }

        if (is_string($timestamp) && preg_match('/^-?\d+$/', trim($timestamp)) === 1) {
            return (int) trim($timestamp);
        }

        return null;
    }
}
