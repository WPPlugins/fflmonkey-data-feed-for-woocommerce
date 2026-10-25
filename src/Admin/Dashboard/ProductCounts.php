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

namespace Fflmonkey\Feed\Admin\Dashboard;

/**
 * Published and drafted products this plugin owns, for the Dashboard widget.
 */
final class ProductCounts {

    /**
     * Counts the plugin's products by status.
     *
     * @return array{published: int, draft: int} The counts.
     */
    public static function read(): array {

        global $wpdb;

        // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- an aggregate no WP API answers without loading every post.
        $rows = $wpdb->get_results(
            "SELECT p.post_status AS status, COUNT(*) AS n
               FROM {$wpdb->posts} p
               JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = '_fflmonkey_canonical_id'
              WHERE p.post_type = 'product' AND p.post_status IN ('publish', 'draft')
              GROUP BY p.post_status"
        );

        $counts = ['published' => 0, 'draft' => 0];

        foreach ((array) $rows as $row) {
            if ($row->status === 'publish') {
                $counts['published'] = (int) $row->n;
            } elseif ($row->status === 'draft') {
                $counts['draft'] = (int) $row->n;
            }
        }

        return $counts;
    }
}
