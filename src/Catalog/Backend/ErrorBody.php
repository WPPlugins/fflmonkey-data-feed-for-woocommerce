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

namespace Fflmonkey\Feed\Catalog\Backend;

/**
 * Reads a JSON error body from the backend: its `error` code, and the licence state behind a `license_not_active` refusal.
 */
final class ErrorBody {

    /** The licence state each `reason` of a `license_not_active` body stands for. */
    private const LICENSE_STATES = [
        'license_suspended' => 'suspended',
        'license_canceled'  => 'canceled',
        'license_pending'   => 'pending',
    ];

    /**
     * The `error` string of the body.
     *
     * @param string $body The raw response body.
     *
     * @return string|null The code, or null when the body is not a JSON object carrying one.
     */
    public function errorCode(string $body): ?string {

        $decoded = $this->decode($body);

        if ($decoded === null) {
            return null;
        }

        return is_string($decoded['error'] ?? null) ? $decoded['error'] : null;
    }

    /**
     * The licence state of a `license_not_active` body.
     *
     * @param string $body The raw response body.
     *
     * @return string|null `suspended`, `canceled` or `pending`, or null when the body says something else.
     */
    public function licenseState(string $body): ?string {

        $decoded = $this->decode($body);

        if ($decoded === null || ($decoded['error'] ?? null) !== 'license_not_active') {
            return null;
        }

        $reason = $decoded['reason'] ?? null;

        if (!is_string($reason)) {
            return null;
        }

        return self::LICENSE_STATES[$reason] ?? null;
    }

    /**
     * The body as a JSON object.
     *
     * @param string $body The raw response body.
     *
     * @return array<string,mixed>|null The decoded object, or null when the body is not one.
     */
    private function decode(string $body): ?array {

        $decoded = json_decode($body, true);

        return is_array($decoded) ? $decoded : null;
    }
}
