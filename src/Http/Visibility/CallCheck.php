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

namespace Fflmonkey\Feed\Http\Visibility;

use Fflmonkey\Feed\Support\Signature;

/**
 * Whether a catalog visibility call is timely and signed with the webhook secret, as a delivery to the inbox is. Pure.
 */
final class CallCheck {

    public const PASSES          = 'passes';
    public const NOT_CONFIGURED  = 'not_configured';
    public const STALE_TIMESTAMP = 'stale_timestamp';
    public const BAD_SIGNATURE   = 'bad_signature';

    /**
     * The verdict on a call.
     *
     * @param string|null $timestamp The X-FFL-Timestamp header.
     * @param string|null $signature The X-FFL-Signature header.
     * @param string $rawBody The body exactly as received.
     * @param list<string> $secrets The current webhook secret, then the previous one.
     * @param int $now The time, as a Unix timestamp.
     * @param int $tolerance Seconds the timestamp may be off, either way.
     *
     * @return string One of the constants.
     */
    public static function verdict(?string $timestamp, ?string $signature, string $rawBody, array $secrets, int $now, int $tolerance): string {

        if ($secrets === []) {
            return self::NOT_CONFIGURED;
        }

        if (!Signature::timestampWithinSkew($timestamp, $now, $tolerance)) {
            return self::STALE_TIMESTAMP;
        }

        if (!Signature::verify($signature, $timestamp, $rawBody, $secrets)) {
            return self::BAD_SIGNATURE;
        }

        return self::PASSES;
    }
}
