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

namespace Fflmonkey\Feed\Events;

// The plugin's own table through $wpdb: the table name is a literal from Schema, every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Install\Schema;

/**
 * Received event bodies, held in their own table until the queue has run them.
 */
class EventPayloads {

    /** Days a body is kept before the sweep removes it. */
    private const RETENTION_DAYS = 7;

    /**
     * Stores an event body, replacing any earlier copy.
     *
     * @param string $eventId The event id.
     * @param array<string,mixed> $serialized The event as an array.
     *
     * @return bool True when stored; false when it could not be, in which case the event must not be acknowledged.
     */
    public function put(string $eventId, array $serialized): bool {

        global $wpdb;

        $json = wp_json_encode($serialized);

        if (!is_string($json)) {
            return false;
        }

        $result = $wpdb->query($wpdb->prepare(
            'REPLACE INTO ' . Schema::eventPayloadsTable() . ' (event_id, payload, received_at) VALUES (%s, %s, %s)',
            $eventId,
            $json,
            gmdate('Y-m-d H:i:s')
        ));

        return $result !== false;
    }

    /**
     * Reads an event body back.
     *
     * @param string $eventId The event id.
     *
     * @return array<string,mixed>|null The event as an array, or null when there is none.
     */
    public function get(string $eventId): ?array {

        global $wpdb;

        $json = $wpdb->get_var($wpdb->prepare(
            'SELECT payload FROM ' . Schema::eventPayloadsTable() . ' WHERE event_id = %s LIMIT 1',
            $eventId
        ));

        if (!is_string($json) || $json === '') {
            return null;
        }

        $decoded = json_decode($json, true);

        return is_array($decoded) ? $decoded : null;
    }

    /**
     * Removes an event body.
     *
     * @param string $eventId The event id.
     *
     * @return void
     */
    public function forget(string $eventId): void {

        global $wpdb;

        $wpdb->delete(Schema::eventPayloadsTable(), ['event_id' => $eventId], ['%s']);
    }

    /**
     * Removes the bodies received longer ago than the retention.
     *
     * @param int $retentionDays How many days a body is kept.
     *
     * @return int The rows removed.
     */
    public function prune(int $retentionDays = self::RETENTION_DAYS): int {

        global $wpdb;

        return (int) $wpdb->query($wpdb->prepare(
            'DELETE FROM ' . Schema::eventPayloadsTable() . ' WHERE received_at < %s',
            gmdate('Y-m-d H:i:s', time() - ($retentionDays * DAY_IN_SECONDS))
        ));
    }

    /**
     * How many bodies are held.
     *
     * @return int The row count.
     */
    public function count(): int {

        global $wpdb;

        return (int) $wpdb->get_var('SELECT COUNT(*) FROM ' . Schema::eventPayloadsTable());
    }
}
