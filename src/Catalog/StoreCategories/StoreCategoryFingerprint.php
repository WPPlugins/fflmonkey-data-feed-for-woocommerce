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

namespace Fflmonkey\Feed\Catalog\StoreCategories;

/**
 * The hash a reported set is remembered by, so an unchanged set is not sent again.
 */
final class StoreCategoryFingerprint {

    /**
     * The fingerprint of a report body.
     *
     * @param array<string,mixed> $payload The body `PUT /store-categories` takes.
     *
     * @return string SHA-256 of its JSON.
     */
    public static function of(array $payload): string {

        return hash('sha256', (string) wp_json_encode($payload));
    }

    /**
     * Whether the last successful report was this set, under this licence.
     *
     * @param array<string,mixed> $lastReport The remembered report.
     * @param array<string,mixed> $payload The body about to be sent.
     * @param string $licenseId The licence it would be sent for.
     *
     * @return bool True when nothing would change on the backend.
     */
    public static function isUnchanged(array $lastReport, array $payload, string $licenseId): bool {

        return ($lastReport['hash'] ?? null) === self::of($payload) && ($lastReport['license_id'] ?? null) === $licenseId;
    }
}
