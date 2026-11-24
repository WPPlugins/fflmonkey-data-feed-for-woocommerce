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

/**
 * What a website health call asks: the report, for one licence. Pure.
 */
final class HealthCall {

    /**
     * @readonly
     *
     * @var string
     */
    public $licenseId;

    /**
     * Holds the licence the call is about.
     *
     * @param string $licenseId The licence id.
     */
    private function __construct(string $licenseId) {

        $this->licenseId = $licenseId;
    }

    /**
     * The call a body carries.
     *
     * @param string $rawBody The body exactly as received.
     *
     * @return self|null The call, or null when the body is not `{license_id}`.
     */
    public static function fromBody(string $rawBody): ?self {

        $body      = json_decode($rawBody, true);
        $licenseId = is_array($body) ? ($body['license_id'] ?? null) : null;

        if (!is_string($licenseId) || $licenseId === '') {
            return null;
        }

        return new self($licenseId);
    }

    /**
     * Whether the call is about this website's licence.
     *
     * @param string $licenseId The licence the website holds.
     *
     * @return bool True when they are the same, whatever the case.
     */
    public function isFor(string $licenseId): bool {

        return $licenseId !== '' && strtolower($licenseId) === strtolower($this->licenseId);
    }
}
