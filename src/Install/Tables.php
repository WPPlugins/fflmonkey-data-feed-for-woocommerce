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

namespace Fflmonkey\Feed\Install;

/**
 * The `CREATE TABLE` statements for the plugin's own tables, in the shape `dbDelta()` reads.
 */
final class Tables {

    /**
     * The idempotency ledger: one row per event decided.
     *
     * @param string $table The prefixed table name.
     * @param string $collate The charset and collation clause.
     *
     * @return string The statement.
     */
    public static function processedEvents(string $table, string $collate): string {

        return "CREATE TABLE {$table} (
            event_id VARCHAR(64) NOT NULL,
            event_type VARCHAR(96) NOT NULL DEFAULT '',
            cursor_value BIGINT UNSIGNED NULL DEFAULT NULL,
            product_id BIGINT UNSIGNED NULL DEFAULT NULL,
            status VARCHAR(16) NOT NULL DEFAULT 'applied',
            processed_at DATETIME NOT NULL,
            PRIMARY KEY  (event_id),
            KEY processed_at (processed_at),
            KEY product_id (product_id)
        ) {$collate};";
    }

    /**
     * Received event bodies, held until the queue runs them; `attempts` and `next_attempt_at` are the orphan sweep's memory.
     *
     * @param string $table The prefixed table name.
     * @param string $collate The charset and collation clause.
     *
     * @return string The statement.
     */
    public static function eventPayloads(string $table, string $collate): string {

        return "CREATE TABLE {$table} (
            event_id VARCHAR(64) NOT NULL,
            payload LONGTEXT NOT NULL,
            received_at DATETIME NOT NULL,
            attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0,
            next_attempt_at DATETIME NULL DEFAULT NULL,
            PRIMARY KEY  (event_id),
            KEY received_at (received_at),
            KEY next_attempt_at (next_attempt_at)
        ) {$collate};";
    }

    /**
     * What the catalog walk saw, one row per canonical id rewritten on every walk.
     *
     * @param string $table The prefixed table name.
     * @param string $collate The charset and collation clause.
     *
     * @return string The statement.
     */
    public static function walkSeen(string $table, string $collate): string {

        return "CREATE TABLE {$table} (
            canonical_id BIGINT UNSIGNED NOT NULL,
            run_id VARCHAR(32) NOT NULL,
            seen_at DATETIME NOT NULL,
            PRIMARY KEY  (canonical_id),
            KEY run_id (run_id)
        ) {$collate};";
    }

    /**
     * The `canonical_id -> post_id` map: one post per canonical id.
     *
     * @param string $table The prefixed table name.
     * @param string $collate The charset and collation clause.
     *
     * @return string The statement.
     */
    public static function productMap(string $table, string $collate): string {

        return "CREATE TABLE {$table} (
            canonical_id BIGINT UNSIGNED NOT NULL,
            post_id BIGINT UNSIGNED NOT NULL,
            PRIMARY KEY  (canonical_id),
            KEY post_id (post_id)
        ) {$collate};";
    }
}
