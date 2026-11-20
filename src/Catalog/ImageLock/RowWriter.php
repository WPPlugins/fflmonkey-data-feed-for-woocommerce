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

namespace Fflmonkey\Feed\Catalog\ImageLock;

// Table names are $wpdb's own; what is concatenated in a loop is placeholders, every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB
// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped

use RuntimeException;

/**
 * Writes the lock's rows: post columns and meta values by CASE, bundles by one INSERT, and fails loudly when a statement fails.
 */
final class RowWriter {

    /** Rows per statement. */
    private const ROWS_PER_STATEMENT = 250;

    /**
     * Sets the three post columns of each attachment.
     *
     * @param array<int,array{guid:string,post_name:string,post_title:string}> $posts By attachment id.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    public function posts(array $posts): void {

        global $wpdb;

        foreach (array_chunk($posts, self::ROWS_PER_STATEMENT, true) as $chunk) {
            $sql    = "UPDATE {$wpdb->posts} SET";
            $values = [];

            foreach (['guid', 'post_name', 'post_title'] as $index => $column) {
                $sql .= ($index > 0 ? ',' : '') . " {$column} = CASE ID";

                foreach ($chunk as $id => $post) {
                    $sql .= ' WHEN %d THEN %s';
                    $values[] = $id;
                    $values[] = $post[$column];
                }

                $sql .= " ELSE {$column} END";
            }

            $sql .= ' WHERE ID IN (' . implode(',', array_fill(0, count($chunk), '%d')) . ')';
            self::run($wpdb->prepare($sql, array_merge($values, array_keys($chunk))));
        }
    }

    /**
     * Sets meta values by meta_id, only on rows still holding one of the given values when any are given.
     *
     * @param array<int,string> $values Meta id to value.
     * @param list<string> $onlyWhen The values a row must still hold to be set; empty for every row.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    public function meta(array $values, array $onlyWhen = []): void {

        global $wpdb;

        foreach (array_chunk($values, self::ROWS_PER_STATEMENT, true) as $chunk) {
            $sql  = "UPDATE {$wpdb->postmeta} SET meta_value = CASE meta_id";
            $args = [];

            foreach ($chunk as $metaId => $value) {
                $sql .= ' WHEN %d THEN %s';
                $args[] = $metaId;
                $args[] = $value;
            }

            $sql .= ' ELSE meta_value END WHERE meta_id IN (' . implode(',', array_fill(0, count($chunk), '%d')) . ')';

            if ($onlyWhen !== []) {
                $sql .= ' AND meta_value IN (' . implode(',', array_fill(0, count($onlyWhen), '%s')) . ')';
            }

            self::run($wpdb->prepare($sql, array_merge($args, array_keys($chunk), $onlyWhen)));
        }
    }

    /**
     * Adds the bundles.
     *
     * @param array<int,string> $bundles Attachment id to bundle meta value.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    public function addBundles(array $bundles): void {

        global $wpdb;

        foreach (array_chunk($bundles, self::ROWS_PER_STATEMENT, true) as $chunk) {
            $args = [];

            foreach ($chunk as $id => $value) {
                $args[] = $id;
                $args[] = AttachmentLock::BUNDLE_META;
                $args[] = $value;
            }

            self::run($wpdb->prepare(
                "INSERT INTO {$wpdb->postmeta} (post_id, meta_key, meta_value) VALUES " . implode(',', array_fill(0, count($chunk), '(%d,%s,%s)')),
                $args
            ));
        }
    }

    /**
     * Deletes meta rows.
     *
     * @param list<int> $metaIds The rows.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    public function deleteMeta(array $metaIds): void {

        global $wpdb;

        foreach (array_chunk($metaIds, self::ROWS_PER_STATEMENT) as $chunk) {
            self::run($wpdb->prepare("DELETE FROM {$wpdb->postmeta} WHERE meta_id IN (" . implode(',', array_fill(0, count($chunk), '%d')) . ')', $chunk));
        }
    }

    /**
     * Drops the cached post and meta of these attachments.
     *
     * @param list<int> $attachmentIds The attachments.
     *
     * @return void
     */
    public function forgetCached(array $attachmentIds): void {

        foreach ($attachmentIds as $id) {
            wp_cache_delete($id, 'posts');
            wp_cache_delete($id, 'post_meta');
        }
    }

    /**
     * Runs one statement.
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
            throw new RuntimeException('The image lock could not write: ' . $wpdb->last_error);
        }
    }
}
