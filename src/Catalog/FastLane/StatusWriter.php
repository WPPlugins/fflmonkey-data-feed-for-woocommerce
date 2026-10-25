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

namespace Fflmonkey\Feed\Catalog\FastLane;

// Table names are $wpdb's own; every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

/**
 * Publishes or drafts a batch per `is_visible`, one statement per direction. Never trashes, and only moves publish <-> draft.
 */
final class StatusWriter {

    /**
     * Writes the status transitions, moving `post_modified` with them.
     *
     * @param list<PendingWrite> $pending The batch.
     *
     * @return void
     */
    public function write(array $pending): void {

        global $wpdb;

        $now    = current_time('mysql');
        $nowGmt = current_time('mysql', 1);

        foreach ($this->transitions($pending) as $status => $postIds) {
            if ($postIds === []) {
                continue;
            }

            $placeholders = implode(',', array_fill(0, count($postIds), '%d'));

            $wpdb->query($wpdb->prepare(
                "UPDATE {$wpdb->posts}
                    SET post_status = %s, post_modified = %s, post_modified_gmt = %s
                  WHERE ID IN ({$placeholders})",
                array_merge([$status, $now, $nowGmt], $postIds)
            ));
        }
    }

    /**
     * Which posts go to publish and which to draft. Pending, private and trashed posts are left where the merchant put them.
     *
     * @param list<PendingWrite> $pending The batch.
     *
     * @return array{publish: list<int>, draft: list<int>} Post ids by the status they move to.
     */
    private function transitions(array $pending): array {

        $transitions = ['publish' => [], 'draft' => []];

        foreach ($pending as $write) {
            $want = $write->projection->postStatus();
            $have = $write->state->postStatus;

            if ($want === $have) {
                continue;
            }

            if ($want === 'draft' && $have === 'publish') {
                $transitions['draft'][] = $write->postId();
            } elseif ($want === 'publish' && $have === 'draft') {
                $transitions['publish'][] = $write->postId();
            }
        }

        return $transitions;
    }
}
