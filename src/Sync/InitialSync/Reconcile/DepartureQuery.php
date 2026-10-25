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

namespace Fflmonkey\Feed\Sync\InitialSync\Reconcile;

// The plugin's own ledger table and core's tables by their $wpdb names, every value through prepare(), read uncached on purpose.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Sync\InitialSync\WalkLedger;

/**
 * The set difference: published products carrying a canonical id the run never saw and no newer event has spoken for.
 */
final class DepartureQuery {

    /**
     * @readonly
     *
     * @var WalkLedger
     */
    private $ledger;

    /**
     * Pairs the query with the ledger it subtracts.
     *
     * @param WalkLedger $ledger What the walk saw.
     */
    public function __construct(WalkLedger $ledger) {

        $this->ledger = $ledger;
    }

    /**
     * The next batch of candidates after a post id, in post id order.
     *
     * Both tests sit in the HAVING because a post may carry several meta rows per key: the question is
     * asked about the post, "was any of it seen" and "what is the newest thing said about it". Only
     * `product` rows: a variation's visibility belongs to its parent.
     *
     * @param string $runId The walk whose ledger is subtracted.
     * @param string $snapshotCursor The walk's snapshot cursor; a product with a higher high-water mark is not a candidate.
     * @param int $afterPost Only posts with a higher id, so batches move forward whether or not anything is drafted.
     * @param int $limit How many at most.
     *
     * @return list<array{post_id:int,canonical_id:int}>
     */
    public function candidates(string $runId, string $snapshotCursor, int $afterPost, int $limit): array {

        global $wpdb;

        $seen = $this->ledger->table();

        $rows = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT p.ID AS post_id,
                        MIN(CAST(cid.meta_value AS UNSIGNED)) AS canonical_id
                   FROM {$wpdb->postmeta} cid
                   INNER JOIN {$wpdb->posts} p
                           ON p.ID = cid.post_id
                   LEFT JOIN {$seen} s
                          ON s.canonical_id = CAST(cid.meta_value AS UNSIGNED)
                         AND s.run_id = %s
                   LEFT JOIN {$wpdb->postmeta} hw
                          ON hw.post_id = p.ID
                         AND hw.meta_key = %s
                  WHERE cid.meta_key = %s
                    AND p.post_type = 'product'
                    AND p.post_status = 'publish'
                    AND p.ID > %d
                  GROUP BY p.ID
                 HAVING COUNT(s.canonical_id) = 0
                    AND (MAX(CAST(hw.meta_value AS UNSIGNED)) IS NULL
                         OR MAX(CAST(hw.meta_value AS UNSIGNED)) <= %d)
                  ORDER BY p.ID ASC
                  LIMIT %d",
                $runId,
                Supersession::META_LAST_EVENT_ID,
                ProductLocator::META_CANONICAL_ID,
                $afterPost,
                (int) $snapshotCursor,
                $limit
            ),
            ARRAY_A
        );

        $candidates = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $candidates[] = [
                'post_id'      => (int) $row['post_id'],
                'canonical_id' => (int) $row['canonical_id'],
            ];
        }

        return $candidates;
    }
}
