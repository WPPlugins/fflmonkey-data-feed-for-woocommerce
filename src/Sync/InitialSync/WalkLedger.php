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

namespace Fflmonkey\Feed\Sync\InitialSync;

// The table is the plugin's own (Install\Schema); what is concatenated in a loop is placeholders, every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Install\Schema;

/**
 * What the catalog walk saw: one row per canonical id, rewritten with the run that saw it.
 */
final class WalkLedger {

    /**
     * @readonly
     *
     * @var string|null
     */
    private $table;

    /**
     * Takes the table to write, or the schema's walk-seen table.
     *
     * @param string|null $table A table name, for the harness; null for the plugin's own.
     */
    public function __construct(?string $table = null) {

        $this->table = $table;
    }

    /**
     * Records the canonical ids one page returned, moving each row's run id forward.
     *
     * @param string $runId The walk's run id.
     * @param list<int> $canonicalIds The ids the page carried.
     * @param string|null $now The time, as Y-m-d H:i:s UTC; null for now.
     *
     * @return int How many rows were recorded.
     */
    public function record(string $runId, array $canonicalIds, ?string $now = null): int {

        global $wpdb;

        $ids = array_values(array_unique(array_filter(
            $canonicalIds,
            static function (int $canonicalId): bool {

                return $canonicalId > 0;
            }
        )));

        if ($ids === [] || $runId === '') {
            return 0;
        }

        $now  = $now ?? gmdate('Y-m-d H:i:s');
        $rows = [];
        $args = [];

        foreach ($ids as $canonicalId) {
            $rows[] = '(%d, %s, %s)';
            $args[] = $canonicalId;
            $args[] = $runId;
            $args[] = $now;
        }

        $wpdb->query($wpdb->prepare(
            'REPLACE INTO ' . $this->table() . ' (canonical_id, run_id, seen_at) VALUES '
                . implode(',', $rows),
            $args
        ));

        return count($ids);
    }

    /**
     * How many distinct products a run has seen, counted from the rows rather than kept beside them.
     *
     * @param string $runId The walk's run id.
     *
     * @return int The count; zero for an empty run id.
     */
    public function countFor(string $runId): int {

        global $wpdb;

        if ($runId === '') {
            return 0;
        }

        return (int) $wpdb->get_var($wpdb->prepare(
            'SELECT COUNT(*) FROM ' . $this->table() . ' WHERE run_id = %s',
            $runId
        ));
    }

    /**
     * Forgets everything. For the harness and a full uninstall.
     *
     * @return void
     */
    public function clear(): void {

        global $wpdb;

        $wpdb->query('DELETE FROM ' . $this->table());
    }

    /**
     * The table the ledger writes.
     *
     * @return string The table's full name.
     */
    public function table(): string {

        return $this->table ?? Schema::walkSeenTable();
    }
}
