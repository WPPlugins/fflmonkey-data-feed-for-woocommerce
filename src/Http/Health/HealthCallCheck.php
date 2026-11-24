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

namespace Fflmonkey\Feed\Http\Health;

use Fflmonkey\Feed\Http\Visibility\CallCheck;

/**
 * Whether a website health call is answered: signed as a catalog visibility call is, about this licence, and allowed. Pure.
 */
final class HealthCallCheck {

    /**
     * The refusal a call earns, in the order the checks run.
     *
     * @param string|null $timestamp The X-FFL-Timestamp header.
     * @param string|null $signature The X-FFL-Signature header.
     * @param string $rawBody The body exactly as received.
     * @param list<string> $secrets The current webhook secret, then the previous one.
     * @param int $now The time, as a Unix timestamp.
     * @param int $tolerance Seconds the timestamp may be off, either way.
     * @param string $licenseId The licence this website holds.
     * @param bool $isSharing Whether sharing the website's health is switched on.
     *
     * @return array{code:string,message:string,status:int}|null The refusal, or null when the call is answered.
     */
    public static function refusal(?string $timestamp, ?string $signature, string $rawBody, array $secrets, int $now, int $tolerance, string $licenseId, bool $isSharing): ?array {

        switch (CallCheck::verdict($timestamp, $signature, $rawBody, $secrets, $now, $tolerance)) {
            case CallCheck::NOT_CONFIGURED:
                return self::refuse('ffl_not_configured', 'Plugin has no webhook secret configured.', 503);
            case CallCheck::STALE_TIMESTAMP:
                return self::refuse('ffl_stale_timestamp', 'Missing or out-of-window X-FFL-Timestamp.', 401);
            case CallCheck::BAD_SIGNATURE:
                return self::refuse('ffl_bad_signature', 'Signature verification failed.', 401);
        }

        $call = HealthCall::fromBody($rawBody);

        if ($call === null) {
            return self::refuse('ffl_bad_request', 'The body must be {license_id}.', 422);
        }

        if (!$call->isFor($licenseId)) {
            return self::refuse('ffl_wrong_license', 'This website holds another licence.', 409);
        }

        if (!$isSharing) {
            return self::refuse('ffl_health_off', 'This website does not share its health.', 403);
        }

        return null;
    }

    /**
     * A refusal.
     *
     * @param string $code The error code.
     * @param string $message What the backend reads.
     * @param int $status The HTTP status.
     *
     * @return array{code:string,message:string,status:int} The refusal.
     */
    private static function refuse(string $code, string $message, int $status): array {

        return ['code' => $code, 'message' => $message, 'status' => $status];
    }
}
