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

// The plugin's own table, named from Schema; every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Install\Schema;

/**
 * The idempotency ledger: one row per event decided, written only after the decision's effect is durable.
 */
final class ProcessedEvents {

    public const STATUS_APPLIED       = 'applied';
    public const STATUS_SKIPPED_STALE = 'skipped_stale';
    public const STATUS_IGNORED       = 'ignored';

    /** Rows older than this are pruned; nothing retries past that envelope. */
    private const RETENTION_DAYS = 30;

    /**
     * Whether the event was decided.
     *
     * @param string $eventId The event id.
     *
     * @return bool
     */
    public function has(string $eventId): bool {

        global $wpdb;

        $table = Schema::processedEventsTable();

        return (bool) $wpdb->get_var(
            $wpdb->prepare("SELECT 1 FROM {$table} WHERE event_id = %s LIMIT 1", $eventId)
        );
    }

    /**
     * The ledger row for an event.
     *
     * @param string $eventId The event id.
     *
     * @return array<string,mixed>|null The row, or null when the event was not decided.
     */
    public function get(string $eventId): ?array {

        global $wpdb;

        $table = Schema::processedEventsTable();
        $row   = $wpdb->get_row(
            $wpdb->prepare("SELECT * FROM {$table} WHERE event_id = %s LIMIT 1", $eventId),
            ARRAY_A
        );

        return is_array($row) ? $row : null;
    }

    /**
     * Records a decision. INSERT IGNORE, so two workers deciding the same event cannot collide.
     *
     * @param Event $event The event decided.
     * @param string $status One of the STATUS_* values.
     * @param int|null $productId The product the event moved, when it names one.
     *
     * @return void
     */
    public function record(
        Event $event,
        string $status = self::STATUS_APPLIED,
        ?int $productId = null
    ): void {

        global $wpdb;

        $table = Schema::processedEventsTable();

        $wpdb->query(
            $wpdb->prepare(
                "INSERT IGNORE INTO {$table}
                    (event_id, event_type, cursor_value, product_id, status, processed_at)
                 VALUES (%s, %s, %d, %s, %s, %s)",
                $event->eventId,
                $event->eventType,
                $event->cursor,
                $productId === null ? null : (string) $productId,
                $status,
                gmdate('Y-m-d H:i:s')
            )
        );
    }

    /**
     * Removes an event's row.
     *
     * @param string $eventId The event id.
     *
     * @return void
     */
    public function forget(string $eventId): void {

        global $wpdb;

        $wpdb->delete(Schema::processedEventsTable(), ['event_id' => $eventId], ['%s']);
    }

    /**
     * Removes rows older than the retention.
     *
     * @param int $retentionDays How many days to keep.
     *
     * @return int Rows removed.
     */
    public function prune(int $retentionDays = self::RETENTION_DAYS): int {

        global $wpdb;

        $table  = Schema::processedEventsTable();
        $cutoff = gmdate('Y-m-d H:i:s', time() - ($retentionDays * DAY_IN_SECONDS));

        return (int) $wpdb->query(
            $wpdb->prepare("DELETE FROM {$table} WHERE processed_at < %s", $cutoff)
        );
    }

    /**
     * How many events were decided.
     *
     * @return int The row count.
     */
    public function count(): int {

        global $wpdb;

        $table = Schema::processedEventsTable();

        return (int) $wpdb->get_var("SELECT COUNT(*) FROM {$table}");
    }
}
