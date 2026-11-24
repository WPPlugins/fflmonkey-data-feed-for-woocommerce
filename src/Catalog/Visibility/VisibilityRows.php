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

namespace Fflmonkey\Feed\Catalog\Visibility;

// Table names are $wpdb's own; what is concatenated is placeholders, every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB
// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped

use RuntimeException;

/**
 * The statements a hide or a restore chunk runs inside its transaction, each over a whole chunk, failing loudly.
 */
final class VisibilityRows {

    /**
     * Locks the chunk's posts that are still published products, so nothing changes them before the commit.
     *
     * @param list<int> $postIds The chunk.
     *
     * @return list<int> The posts locked.
     *
     * @throws RuntimeException When the database refuses.
     */
    public function lockPublished(array $postIds): array {

        global $wpdb;

        if ($postIds === []) {
            return [];
        }

        return $this->column($wpdb->prepare(
            "SELECT ID FROM {$wpdb->posts}
              WHERE ID IN (" . self::placeholders($postIds, '%d') . ")
                AND post_type = 'product'
                AND post_status = 'publish'
                FOR UPDATE",
            $postIds
        ));
    }

    /**
     * Locks the chunk's posts that are still drafts carrying the hidden mark, and the mark rows with them, so a mark an event is taking away is waited for.
     *
     * @param list<int> $postIds The chunk.
     *
     * @return list<int> The posts locked.
     *
     * @throws RuntimeException When the database refuses.
     */
    public function lockMarkedDrafts(array $postIds): array {

        global $wpdb;

        if ($postIds === []) {
            return [];
        }

        $locked = $this->column($wpdb->prepare(
            "SELECT p.ID FROM {$wpdb->posts} p
               JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s
              WHERE p.ID IN (" . self::placeholders($postIds, '%d') . ")
                AND p.post_type = 'product'
                AND p.post_status = 'draft'
                FOR UPDATE",
            array_merge([HiddenMark::META], $postIds)
        ));

        return array_values(array_unique($locked));
    }

    /**
     * The chunk's posts that already carry the hidden mark.
     *
     * @param list<int> $postIds The chunk.
     *
     * @return list<int> The posts marked.
     *
     * @throws RuntimeException When the database refuses.
     */
    public function markedAmong(array $postIds): array {

        global $wpdb;

        if ($postIds === []) {
            return [];
        }

        return $this->column($wpdb->prepare(
            "SELECT DISTINCT post_id FROM {$wpdb->postmeta}
              WHERE meta_key = %s
                AND post_id IN (" . self::placeholders($postIds, '%d') . ')',
            array_merge([HiddenMark::META], $postIds)
        ));
    }

    /**
     * Adds the hidden mark to each post, in one statement.
     *
     * @param list<int> $postIds The posts.
     * @param string $hiddenAt When they were hidden, in UTC.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    public function addMarks(array $postIds, string $hiddenAt): void {

        global $wpdb;

        if ($postIds === []) {
            return;
        }

        $values = [];

        foreach ($postIds as $postId) {
            $values[] = $postId;
            $values[] = HiddenMark::META;
            $values[] = $hiddenAt;
        }

        self::run($wpdb->prepare(
            "INSERT INTO {$wpdb->postmeta} (post_id, meta_key, meta_value) VALUES " . self::placeholders($postIds, '(%d,%s,%s)'),
            $values
        ));
    }

    /**
     * Moves posts from one status to another in one statement, `post_modified` with them; a post no longer in the first status is left alone.
     *
     * @param list<int> $postIds The posts.
     * @param string $from The status they must still have.
     * @param string $to The status they move to.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    public function moveStatus(array $postIds, string $from, string $to): void {

        global $wpdb;

        if ($postIds === []) {
            return;
        }

        self::run($wpdb->prepare(
            "UPDATE {$wpdb->posts}
                SET post_status = %s, post_modified = %s, post_modified_gmt = %s
              WHERE ID IN (" . self::placeholders($postIds, '%d') . ')
                AND post_status = %s',
            array_merge([$to, current_time('mysql'), current_time('mysql', true)], $postIds, [$from])
        ));
    }

    /**
     * Removes the hidden mark from each post, every row of it, in one statement.
     *
     * @param list<int> $postIds The posts.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    public function dropMarks(array $postIds): void {

        global $wpdb;

        if ($postIds === []) {
            return;
        }

        self::run($wpdb->prepare(
            "DELETE FROM {$wpdb->postmeta}
              WHERE meta_key = %s
                AND post_id IN (" . self::placeholders($postIds, '%d') . ')',
            array_merge([HiddenMark::META], $postIds)
        ));
    }

    /**
     * Runs a read and answers its first column as post ids.
     *
     * @param string|null $sql The prepared statement.
     *
     * @return list<int> The ids.
     *
     * @throws RuntimeException When the database refuses.
     */
    private function column(?string $sql): array {

        global $wpdb;

        if ($sql === null) {
            throw new RuntimeException('The catalog visibility could not prepare a read.');
        }

        $ids = $wpdb->get_col($sql);

        if ($wpdb->last_error !== '') {
            throw new RuntimeException('The catalog visibility could not read: ' . $wpdb->last_error);
        }

        return array_values(array_map('intval', is_array($ids) ? $ids : []));
    }

    /**
     * Runs one write.
     *
     * @param string|null $sql The prepared statement.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    private static function run(?string $sql): void {

        global $wpdb;

        if ($sql === null || $wpdb->query($sql) === false) {
            throw new RuntimeException('The catalog visibility could not write: ' . $wpdb->last_error);
        }
    }

    /**
     * One placeholder group per id, comma separated.
     *
     * @param list<int> $postIds The ids.
     * @param string $group The placeholder group.
     *
     * @return string The placeholders.
     */
    private static function placeholders(array $postIds, string $group): string {

        return implode(',', array_fill(0, count($postIds), $group));
    }
}
