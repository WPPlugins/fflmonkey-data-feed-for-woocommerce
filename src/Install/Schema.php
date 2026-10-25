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

// The plugin's own tables, named here; every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB

/**
 * The plugin's own tables: the ledger, the held event bodies, what the walk saw, and the canonical-id map.
 */
final class Schema {

    /** Bumped when a table definition changes; compared with the stored option on every boot. */
    public const VERSION = 5;

    public const VERSION_OPTION = 'fflmonkey_feed_schema_version';

    /** Whether the canonical-id map could be created on this host, answered once at install. */
    public const MAP_OPTION = 'fflmonkey_feed_has_product_map';

    /**
     * The idempotency ledger's table name.
     *
     * @return string The prefixed name.
     */
    public static function processedEventsTable(): string {

        global $wpdb;

        return $wpdb->prefix . 'fflmonkey_feed_processed_events';
    }

    /**
     * The `canonical_id -> post_id` map's table name. An index, never a source of truth.
     *
     * @return string The prefixed name.
     */
    public static function productMapTable(): string {

        global $wpdb;

        return $wpdb->prefix . 'fflmonkey_feed_product_map';
    }

    /**
     * The held event bodies' table name.
     *
     * @return string The prefixed name.
     */
    public static function eventPayloadsTable(): string {

        global $wpdb;

        return $wpdb->prefix . 'fflmonkey_feed_event_payloads';
    }

    /**
     * The walk ledger's table name.
     *
     * @return string The prefixed name.
     */
    public static function walkSeenTable(): string {

        global $wpdb;

        return $wpdb->prefix . 'fflmonkey_feed_walk_seen';
    }

    /**
     * Activation hook.
     *
     * @return void
     */
    public static function activate(): void {

        self::install();
    }

    /**
     * Installs when the stored schema version is behind; cheap when it is current.
     *
     * @return void
     */
    public static function maybeUpgrade(): void {

        if ((int) get_option(self::VERSION_OPTION, 0) === self::VERSION) {
            return;
        }

        self::install();
    }

    /**
     * Creates or upgrades every table and records the schema version.
     *
     * @return void
     */
    public static function install(): void {

        global $wpdb;

        require_once ABSPATH . 'wp-admin/includes/upgrade.php';

        $collate = $wpdb->get_charset_collate();

        dbDelta(Tables::processedEvents(self::processedEventsTable(), $collate));
        dbDelta(Tables::eventPayloads(self::eventPayloadsTable(), $collate));
        dbDelta(Tables::walkSeen(self::walkSeenTable(), $collate));

        self::installProductMap($collate);

        update_option(self::VERSION_OPTION, self::VERSION, false);
    }

    /**
     * Fills the canonical-id map from the post meta already in the store.
     *
     * @return int Rows inserted.
     */
    public static function backfillProductMap(): int {

        return ProductMapBackfill::run();
    }

    /**
     * Whether the canonical-id map is available on this install, from the option written at install.
     *
     * @return bool
     */
    public static function hasProductMap(): bool {

        return get_option(self::MAP_OPTION, 'no') === 'yes';
    }

    /**
     * Drops every table and forgets the versions. For uninstall and the test harness, never for deactivation.
     *
     * @return void
     */
    public static function drop(): void {

        global $wpdb;

        $tables = [
            self::processedEventsTable(),
            self::productMapTable(),
            self::eventPayloadsTable(),
            self::walkSeenTable(),
        ];

        foreach ($tables as $table) {
            $wpdb->query("DROP TABLE IF EXISTS {$table}");
        }

        delete_option(self::VERSION_OPTION);
        delete_option(self::MAP_OPTION);
    }

    /**
     * Creates the canonical-id map, records whether the database allowed it, and fills it when it did.
     *
     * @param string $collate The charset and collation clause.
     *
     * @return void
     */
    private static function installProductMap(string $collate): void {

        $table = self::productMapTable();

        dbDelta(Tables::productMap($table, $collate));

        $exists = self::tableExists($table);

        update_option(self::MAP_OPTION, $exists ? 'yes' : 'no', true);

        if (!$exists) {
            return;
        }

        self::backfillProductMap();
    }

    /**
     * Whether a table is there, asked of the database.
     *
     * @param string $table The prefixed table name.
     *
     * @return bool
     */
    private static function tableExists(string $table): bool {

        global $wpdb;

        return (string) $wpdb->get_var(
            $wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($table))
        ) === $table;
    }
}
