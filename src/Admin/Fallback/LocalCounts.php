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

// Counts for display, read with $wpdb: table names come from Install\Schema or
// $wpdb's own properties, every value goes through prepare(), nothing writes.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Install\Schema;
use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * The numbers on the panel, counted in this WordPress with no network call.
 */
final class LocalCounts {

    /**
     * Products this plugin owns, by post status.
     *
     * @return array{published: int, draft: int, total: int} The counts.
     */
    public function products(): array {

        global $wpdb;

        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT p.post_status AS status, COUNT(*) AS n
               FROM {$wpdb->posts} p
               JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s
              WHERE p.post_type = 'product'
              GROUP BY p.post_status",
            ProductLocator::META_CANONICAL_ID
        ), ARRAY_A);

        $counts = ['published' => 0, 'draft' => 0, 'total' => 0];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $count  = (int) ($row['n'] ?? 0);
            $status = (string) ($row['status'] ?? '');

            $counts['total'] += $count;

            if ($status === 'publish') {
                $counts['published'] += $count;
            } elseif ($status === 'draft') {
                $counts['draft'] += $count;
            }
        }

        return $counts;
    }

    /**
     * Updates applied in the last day, and those still waiting or retrying.
     *
     * @return array{applied_24h: int, waiting: int, retrying: int} The counts.
     */
    public function activity(): array {

        global $wpdb;

        // UTC: processed_at is written with gmdate().
        $since = gmdate('Y-m-d H:i:s', time() - DAY_IN_SECONDS);

        $applied = (int) $wpdb->get_var($wpdb->prepare(
            'SELECT COUNT(*) FROM ' . Schema::processedEventsTable() . " WHERE status = 'applied' AND processed_at >= %s",
            $since
        ));

        return ['applied_24h' => $applied] + $this->queued();
    }

    /**
     * Events received and not yet applied, and how many of those have failed at least once.
     *
     * @return array{waiting: int, retrying: int} The counts, zero when the payload table was never installed.
     */
    private function queued(): array {

        global $wpdb;

        $payloads = Schema::eventPayloadsTable();

        if (!$this->tableExists($payloads)) {
            return ['waiting' => 0, 'retrying' => 0];
        }

        return [
            'waiting'  => (int) $wpdb->get_var("SELECT COUNT(*) FROM {$payloads}"),
            'retrying' => (int) $wpdb->get_var("SELECT COUNT(*) FROM {$payloads} WHERE attempts > 0"),
        ];
    }

    /**
     * Whether a table exists.
     *
     * @param string $table The table's full name.
     *
     * @return bool
     */
    private function tableExists(string $table): bool {

        global $wpdb;

        return (string) $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $table)) === $table;
    }
}
