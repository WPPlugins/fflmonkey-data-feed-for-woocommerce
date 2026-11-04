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

namespace Fflmonkey\Feed\Admin\Fallback;

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Sync\InitialSync\SyncState;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;

/**
 * What only this side of the connection knows, as values: credentials present or absent, never printed.
 */
final class LocalFacts {

    /**
     * Reads the facts.
     *
     * @param Settings $settings This store's settings.
     * @param SyncState $state The first import's state.
     *
     * @return array<string, mixed> The facts, with the import's under `sync`.
     */
    public static function read(Settings $settings, SyncState $state): array {

        $meta = $settings->licenseMeta();

        return [
            'connected'          => $settings->isConnected(),
            'store_name'         => self::string($meta, 'name'),
            'site_name'          => wp_specialchars_decode((string) get_bloginfo('name'), ENT_QUOTES),
            'license_status'     => self::string($meta, 'status'),
            'domain'             => self::string($meta, 'domain'),
            'backend'            => $settings->apiBase(),
            'license_key_set'    => $settings->licenseKey() !== '',
            'license_key_pinned' => $settings->licenseKeyIsPinned(),
            'license_id'         => $settings->licenseId(),
            'webhook_secret_set' => $settings->isConfigured(),
            'inbox_url'          => rest_url('fflmonkey/v1/inbox'),
            'can_call_backend'   => $settings->canCallBackend(),
            'sync'               => self::sync($state),
            'catalogue_removed'  => (new CatalogueRemoval())->isMarked(),
        ];
    }

    /**
     * The first import's state, with what the panel and the screens derive from it.
     *
     * @param SyncState $state The first import's state.
     *
     * @return array<string, mixed> Status, counts, times, the last error, and the derived flags.
     */
    private static function sync(SyncState $state): array {

        return [
            'status'       => $state->status,
            'imported'     => $state->imported,
            'total'        => $state->total,
            'started_at'   => $state->startedAt,
            'last_page_at' => $state->lastPageAt,
            'last_error'   => $state->lastError,
            'stalled'      => $state->looksStalled(time()),
            'has_started'  => $state->hasStarted(),
            'is_running'   => $state->isRunning(),
            'is_complete'  => $state->isComplete(),
            'can_resume'   => $state->canResume(),
        ];
    }

    /**
     * A string from the licence's last known facts.
     *
     * @param array<string, mixed> $meta The licence meta.
     * @param string $key The fact's key.
     *
     * @return string The value, or an empty string when it is missing or not a string.
     */
    private static function string(array $meta, string $key): string {

        return isset($meta[$key]) && is_string($meta[$key]) ? $meta[$key] : '';
    }
}
