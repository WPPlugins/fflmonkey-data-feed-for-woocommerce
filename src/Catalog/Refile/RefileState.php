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

namespace Fflmonkey\Feed\Catalog\Refile;

use Fflmonkey\Feed\Catalog\CategoryTree;

/**
 * The re-file's two options: the pass in progress, and the last version a full pass applied.
 */
final class RefileState {

    /**
     * The pass in progress or the last one: `{license_id, requested, run_id, version, mode, after, seen, refiled, status, reason, attempts, started_at, updated_at, finished_at}`.
     * `status` is `running`, `stopped` or `done`; `after` is the last post id filed.
     */
    public const OPTION_STATE = 'fflmonkey_feed_category_refile';

    /** The last version a full pass applied: `{license_id, version, applied_at}`. */
    public const OPTION_APPLIED = 'fflmonkey_feed_category_mapping_applied';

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
     * A fresh pass toward a version, starting from the first post.
     *
     * @param string $licenseId The licence the pass is for.
     * @param string $version The version the heartbeat brought.
     *
     * @return array<string, mixed> The new state.
     */
    public function fresh(string $licenseId, string $version): array {

        return [
            'license_id' => $licenseId,
            'requested'  => $version,
            'run_id'     => wp_generate_uuid4(),
            'version'    => null,
            'mode'       => null,
            'after'      => 0,
            'seen'       => 0,
            'refiled'    => 0,
            'status'     => 'running',
            'reason'     => null,
            'attempts'   => 0,
            'started_at' => gmdate('c'),
            'updated_at' => gmdate('c'),
        ];
    }

    /**
     * Marks the start of a pass against a fresh tree, from the first post.
     *
     * @param array<string, mixed> $state The pass.
     * @param CategoryTree $tree The tree the pass files against.
     *
     * @return array<string, mixed> The saved state.
     */
    public function begin(array $state, CategoryTree $tree): array {

        $state['version']    = $tree->version ?? (string) ($state['requested'] ?? '');
        $state['mode']       = $tree->mode;
        $state['after']      = 0;
        $state['seen']       = 0;
        $state['refiled']    = 0;
        $state['updated_at'] = gmdate('c');

        $this->save($state);

        return $state;
    }

    /**
     * Whether the pass is running or stopped toward this version under this licence.
     *
     * @param array<string, mixed> $state The pass.
     * @param string $licenseId This store's licence.
     * @param string $version The version the heartbeat brought.
     *
     * @return bool
     */
    public function isWorkingToward(array $state, string $licenseId, string $version): bool {

        if (!in_array($state['status'] ?? null, ['running', 'stopped'], true)) {
            return false;
        }

        if (($state['license_id'] ?? null) !== $licenseId) {
            return false;
        }

        return ($state['requested'] ?? null) === $version || ($state['version'] ?? null) === $version;
    }

    /**
     * The version applied under this licence.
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
     * Whether no version was ever applied here, under any licence.
     *
     * @return bool
     */
    public function neverApplied(): bool {

        $record = get_option(self::OPTION_APPLIED, []);

        return !is_array($record) || !is_string($record['version'] ?? null);
    }

    /**
     * Records the version a full pass applied.
     *
     * @param string $licenseId The licence the pass was for.
     * @param string $version The version applied.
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
