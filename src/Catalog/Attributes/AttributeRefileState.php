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

namespace Fflmonkey\Feed\Catalog\Attributes;

/**
 * The attribute re-file's two options: the pass in progress, and the last filter list version a full pass applied.
 */
final class AttributeRefileState {

    public const OPTION_STATE = 'fflmonkey_feed_attribute_refile';

    public const OPTION_APPLIED = 'fflmonkey_feed_attribute_filters_applied';

    /**
     * The pass, read past the request's option cache: another process may have restarted it.
     *
     * @return array<string, mixed> The state, or an empty array.
     */
    public function load(): array {

        wp_cache_delete(self::OPTION_STATE, 'options');

        $state = get_option(self::OPTION_STATE, []);

        return is_array($state) ? $state : [];
    }

    /**
     * Saves the pass.
     *
     * @param array<string, mixed> $state The state.
     *
     * @return void
     */
    public function save(array $state): void {

        update_option(self::OPTION_STATE, $state, false);
    }

    /**
     * A new pass toward a version, from the first imported product.
     *
     * @param string $licenseId This store's licence.
     * @param string $version The filter list version to apply.
     *
     * @return array<string, mixed> The state.
     */
    public function fresh(string $licenseId, string $version): array {

        return [
            'license_id' => $licenseId,
            'version'    => $version,
            'run_id'     => wp_generate_uuid4(),
            'after'      => 0,
            'seen'       => 0,
            'rewritten'  => 0,
            'status'     => 'running',
            'reason'     => null,
            'attempts'   => 0,
            'started_at' => gmdate('c'),
            'updated_at' => gmdate('c'),
        ];
    }

    /**
     * Whether a running or stopped pass already works toward this version for this licence.
     *
     * @param array<string, mixed> $state The pass.
     * @param string $licenseId This store's licence.
     * @param string $version The version.
     *
     * @return bool True when it does.
     */
    public function isWorkingToward(array $state, string $licenseId, string $version): bool {

        return in_array($state['status'] ?? null, ['running', 'stopped'], true)
            && ($state['license_id'] ?? null) === $licenseId
            && ($state['version'] ?? null) === $version;
    }

    /**
     * Whether a pass is running or stopped under this licence, toward any version.
     *
     * @param array<string, mixed> $state The pass.
     * @param string $licenseId This store's licence.
     *
     * @return bool True when one is.
     */
    public function hasPassUnderWay(array $state, string $licenseId): bool {

        return in_array($state['status'] ?? null, ['running', 'stopped'], true)
            && ($state['license_id'] ?? null) === $licenseId;
    }

    /**
     * The version a full pass applied under this licence.
     *
     * @param string $licenseId This store's licence.
     *
     * @return string|null The version, or null when none was applied under it.
     */
    public function appliedVersion(string $licenseId): ?string {

        $applied = get_option(self::OPTION_APPLIED, []);

        if (!is_array($applied) || ($applied['license_id'] ?? null) !== $licenseId) {
            return null;
        }

        return is_string($applied['version'] ?? null) ? $applied['version'] : null;
    }

    /**
     * Records the version a full pass applied.
     *
     * @param string $licenseId This store's licence.
     * @param string $version The version.
     *
     * @return void
     */
    public function recordApplied(string $licenseId, string $version): void {

        update_option(self::OPTION_APPLIED, [
            'license_id' => $licenseId,
            'version'    => $version,
            'applied_at' => gmdate('c'),
        ], false);
    }
}
