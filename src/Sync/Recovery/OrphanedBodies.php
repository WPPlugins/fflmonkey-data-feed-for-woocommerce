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

namespace Fflmonkey\Feed\Sync\Recovery;

// The plugin's own tables by their Schema names, every value through prepare(), read uncached on purpose.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Install\Schema;

/**
 * Stored bodies with no ledger row: work that was taken and never decided. Least tried first, then oldest first.
 */
final class OrphanedBodies {

    /**
     * Selects the bodies due for another turn.
     *
     * Attempts order before age so an untried body never queues behind one that already had its turn; the
     * age floor applies to every row because `next_attempt_at` is null until a body has been tried once.
     *
     * @param int $limit How many at most, one at least.
     * @param int $minAgeSeconds How long a body has to sit unfinished before it counts as orphaned.
     * @param int $maxAttempts Bodies at or past this many attempts are left alone.
     *
     * @return array<string,array{body:array<string,mixed>,attempts:int}> Keyed by event id.
     */
    public function select(int $limit, int $minAgeSeconds, int $maxAttempts): array {

        global $wpdb;

        $now = gmdate('Y-m-d H:i:s');

        $rows = $wpdb->get_results(
            $wpdb->prepare(
                'SELECT p.event_id, p.payload, p.attempts
                   FROM ' . Schema::eventPayloadsTable() . ' p
                   LEFT JOIN ' . Schema::processedEventsTable() . ' l ON l.event_id = p.event_id
                  WHERE l.event_id IS NULL
                    AND p.received_at <= %s
                    AND p.attempts < %d
                    AND (p.next_attempt_at IS NULL OR p.next_attempt_at <= %s)
                  ORDER BY p.attempts ASC, p.received_at ASC
                  LIMIT %d',
                gmdate('Y-m-d H:i:s', time() - $minAgeSeconds),
                $maxAttempts,
                $now,
                max(1, $limit)
            ),
            ARRAY_A
        );

        $bodies = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $decoded = json_decode((string) $row['payload'], true);

            $bodies[(string) $row['event_id']] = [
                'body'     => is_array($decoded) ? $decoded : [],
                'attempts' => (int) $row['attempts'],
            ];
        }

        return $bodies;
    }
}
