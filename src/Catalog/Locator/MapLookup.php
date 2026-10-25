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

namespace Fflmonkey\Feed\Catalog\Locator;

// The plugin's own table, named from Schema; every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Install\Schema;
use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * The `canonical_id -> post_id` map: a proposal confirmed against `wp_posts` and `wp_postmeta` on every read.
 */
final class MapLookup {

    /**
     * The posts the map names for these ids that are still live products carrying the canonical id.
     *
     * @param list<int> $canonicalIds The canonical product ids.
     *
     * @return array<int,int> Canonical id to post id, missing ids absent.
     */
    public function find(array $canonicalIds): array {

        global $wpdb;

        $placeholders = implode(',', array_fill(0, count($canonicalIds), '%d'));
        $table        = Schema::productMapTable();

        $rows = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT m.canonical_id, m.post_id
                   FROM {$table} m
                   INNER JOIN {$wpdb->posts} p ON p.ID = m.post_id
                   INNER JOIN {$wpdb->postmeta} pm
                           ON pm.post_id = m.post_id
                          AND pm.meta_key = %s
                          AND pm.meta_value = CAST(m.canonical_id AS CHAR)
                  WHERE m.canonical_id IN ({$placeholders})
                    AND p.post_type IN ('product', 'product_variation')
                    AND p.post_status != 'trash'",
                array_merge([ProductLocator::META_CANONICAL_ID], $canonicalIds)
            ),
            ARRAY_A
        );

        $found = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $found[(int) $row['canonical_id']] = (int) $row['post_id'];
        }

        return $found;
    }

    /**
     * Writes where these canonical products live. REPLACE, so a canonical id that moved to another post follows it.
     *
     * @param array<int,int> $postIdsByCanonicalId Canonical id to post id.
     *
     * @return void
     */
    public function remember(array $postIdsByCanonicalId): void {

        global $wpdb;

        $rows = [];
        $args = [];

        foreach ($postIdsByCanonicalId as $canonicalId => $postId) {
            $rows[] = '(%d, %d)';
            $args[] = (int) $canonicalId;
            $args[] = (int) $postId;
        }

        $wpdb->query($wpdb->prepare(
            'REPLACE INTO ' . Schema::productMapTable() . ' (canonical_id, post_id) VALUES '
                . implode(',', $rows),
            $args
        ));
    }

    /**
     * Drops every row naming this post.
     *
     * @param int $postId The post.
     *
     * @return void
     */
    public function forget(int $postId): void {

        global $wpdb;

        $wpdb->delete(Schema::productMapTable(), ['post_id' => $postId], ['%d']);
    }
}
