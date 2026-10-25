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

namespace Fflmonkey\Feed\Catalog;

// Core tables named from $wpdb's own properties; the one literal is a meta key.
// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB

/**
 * Collapses products that share a canonical id: the lowest post id survives, the others are trashed, never deleted.
 */
final class DuplicateProductRepair {

    /**
     * Trashes every duplicate, or counts what would be.
     *
     * @param bool $dryRun True to count without trashing.
     *
     * @return array{groups:int,trashed:int} How many canonical ids were duplicated and how many posts were (or would be) trashed.
     */
    public function repair(bool $dryRun = false): array {

        $groups  = $this->duplicateGroups();
        $trashed = 0;

        foreach ($groups as $postIds) {
            $trashed += $this->trashLosers($postIds, $dryRun);
        }

        return ['groups' => count($groups), 'trashed' => $trashed];
    }

    /**
     * The post ids per canonical id carried by more than one live product, lowest first.
     *
     * @return list<list<int>> The groups.
     */
    private function duplicateGroups(): array {

        global $wpdb;

        $rows = $wpdb->get_results(
            "SELECT pm.meta_value AS canonical_id, GROUP_CONCAT(pm.post_id ORDER BY pm.post_id ASC) AS ids
               FROM {$wpdb->postmeta} pm
               INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id
              WHERE pm.meta_key = '_fflmonkey_canonical_id'
                AND p.post_type = 'product'
                AND p.post_status != 'trash'
              GROUP BY pm.meta_value
             HAVING COUNT(*) > 1",
            ARRAY_A
        );

        $groups = [];

        foreach ((array) $rows as $row) {
            $groups[] = array_map('intval', explode(',', (string) $row['ids']));
        }

        return $groups;
    }

    /**
     * Trashes every post in the group but the first, which the locator already returns.
     *
     * @param list<int> $postIds The group, lowest first.
     * @param bool $dryRun True to count without trashing.
     *
     * @return int How many were (or would be) trashed.
     */
    private function trashLosers(array $postIds, bool $dryRun): int {

        array_shift($postIds);

        foreach ($postIds as $postId) {
            if (!$dryRun) {
                wp_trash_post($postId);
            }
        }

        return count($postIds);
    }
}
