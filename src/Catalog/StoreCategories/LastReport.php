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
 * The option that remembers the last report: the last success, and beside it what the last failure said.
 */
final class LastReport {

    /** `{license_id, hash, reported_at, count, truncated}`, plus `error` and `failed_at`. Not autoloaded. */
    public const OPTION = 'fflmonkey_feed_store_categories_report';

    /**
     * The remembered report.
     *
     * @return array<string,mixed> The option, or `[]` when there is none.
     */
    public function read(): array {

        $last = get_option(self::OPTION, []);

        return is_array($last) ? $last : [];
    }

    /**
     * Remembers a report the backend accepted, in place of everything before it.
     *
     * @param string $licenseId The licence it was sent for.
     * @param array<string,mixed> $payload The body that was sent.
     * @param string $reportedAt When the backend says it took it.
     *
     * @return void
     */
    public function recordSuccess(string $licenseId, array $payload, string $reportedAt): void {

        update_option(self::OPTION, [
            'license_id'  => $licenseId,
            'hash'        => StoreCategoryFingerprint::of($payload),
            'reported_at' => $reportedAt,
            'count'       => count($payload['categories']),
            'truncated'   => $payload['truncated'],
        ], false);
    }

    /**
     * Remembers why a report did not land, leaving the last success standing.
     *
     * @param string $error The reason.
     *
     * @return void
     */
    public function recordFailure(string $error): void {

        update_option(self::OPTION, array_merge($this->read(), [
            'error'     => $error,
            'failed_at' => gmdate('c'),
        ]), false);
    }
}
