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

use Fflmonkey\Feed\Catalog\Images\PointerMeta;

/**
 * Finds the plugin's attachments and products to lock, the locked ones of a lock, and reads their rows.
 */
final class LockedAttachments {

    /**
     * The next attachments of ours that are not locked.
     *
     * @param int $limit At most this many.
     *
     * @return list<int> Their ids, ascending.
     */
    public function unlocked(int $limit): array {

        global $wpdb;

        return array_map('intval', (array) $wpdb->get_col($wpdb->prepare(
            "SELECT DISTINCT p.ID
               FROM {$wpdb->posts} p
              INNER JOIN {$wpdb->postmeta} f ON f.post_id = p.ID AND f.meta_key = '_wp_attached_file' AND f.meta_value LIKE %s
              INNER JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = %s AND s.meta_value <> ''
               LEFT JOIN {$wpdb->postmeta} l ON l.post_id = p.ID AND l.meta_key = %s
              WHERE p.post_type = 'attachment' AND l.meta_id IS NULL
              ORDER BY p.ID ASC
              LIMIT %d",
            $wpdb->esc_like('ffl-cdn/') . '%',
            PointerMeta::SOURCE_URL,
            AttachmentLock::BUNDLE_META,
            $limit
        )));
    }

    /**
     * The next products of ours whose photograph addresses are not locked.
     *
     * @param int $limit At most this many.
     *
     * @return list<int> Their ids, ascending.
     */
    public function unlockedProducts(int $limit): array {

        global $wpdb;

        return array_map('intval', (array) $wpdb->get_col($wpdb->prepare(
            "SELECT DISTINCT m.post_id
               FROM {$wpdb->postmeta} m
              INNER JOIN {$wpdb->postmeta} c ON c.post_id = m.post_id AND c.meta_key = '_fflmonkey_canonical_id'
               LEFT JOIN {$wpdb->postmeta} l ON l.post_id = m.post_id AND l.meta_key = %s
              WHERE m.meta_key IN (%s, %s) AND m.meta_value NOT IN (%s, %s) AND l.meta_id IS NULL
              ORDER BY m.post_id ASC
              LIMIT %d",
            AttachmentLock::BUNDLE_META,
            AttachmentLock::PRODUCT_META_KEYS[0],
            AttachmentLock::PRODUCT_META_KEYS[1],
            AttachmentLock::PRODUCT_NEUTRAL[0],
            AttachmentLock::PRODUCT_NEUTRAL[1],
            $limit
        )));
    }

    /**
     * The photograph meta rows of products, locked against other writers until the transaction ends.
     *
     * @param list<int> $productIds The products.
     *
     * @return array<int,list<array{meta_id:int,meta_key:string,meta_value:string}>> By product id.
     */
    public function productRows(array $productIds): array {

        global $wpdb;

        if ($productIds === []) {
            return [];
        }

        $ids  = implode(',', array_fill(0, count($productIds), '%d'));
        $meta = $wpdb->get_results($wpdb->prepare(
            "SELECT meta_id, post_id, meta_key, meta_value FROM {$wpdb->postmeta} WHERE post_id IN ({$ids}) AND meta_key IN (%s, %s) ORDER BY meta_id ASC FOR UPDATE",
            array_merge($productIds, AttachmentLock::PRODUCT_META_KEYS)
        ), ARRAY_A);
        $rows = [];

        foreach (is_array($meta) ? $meta : [] as $row) {
            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key, WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- A postmeta row read back, not a query argument.
            $rows[(int) $row['post_id']][] = ['meta_id' => (int) $row['meta_id'], 'meta_key' => (string) $row['meta_key'], 'meta_value' => (string) $row['meta_value']];
        }

        return $rows;
    }

    /**
     * How many attachments of ours are not locked.
     *
     * @return int The count.
     */
    public function unlockedCount(): int {

        global $wpdb;

        return (int) $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(DISTINCT p.ID)
               FROM {$wpdb->posts} p
              INNER JOIN {$wpdb->postmeta} f ON f.post_id = p.ID AND f.meta_key = '_wp_attached_file' AND f.meta_value LIKE %s
              INNER JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = %s AND s.meta_value <> ''
               LEFT JOIN {$wpdb->postmeta} l ON l.post_id = p.ID AND l.meta_key = %s
              WHERE p.post_type = 'attachment' AND l.meta_id IS NULL",
            $wpdb->esc_like('ffl-cdn/') . '%',
            PointerMeta::SOURCE_URL,
            AttachmentLock::BUNDLE_META
        ));
    }

    /**
     * The next bundles of one lock, leaving out posts that carry more than one bundle.
     *
     * @param string $lockId The lock.
     * @param int $limit At most this many.
     *
     * @return array<int,array{meta_id:int,value:string}> Attachment id to its bundle row.
     */
    public function bundles(string $lockId, int $limit): array {

        global $wpdb;

        $rows = $wpdb->get_results($wpdb->prepare(
            "SELECT b.post_id, b.meta_id, b.meta_value FROM {$wpdb->postmeta} b
              WHERE b.meta_key = %s AND b.meta_value LIKE %s
                AND NOT EXISTS (SELECT 1 FROM {$wpdb->postmeta} o WHERE o.post_id = b.post_id AND o.meta_key = b.meta_key AND o.meta_id <> b.meta_id)
              ORDER BY b.post_id ASC
              LIMIT %d",
            AttachmentLock::BUNDLE_META,
            $wpdb->esc_like('{"lock":"' . $lockId . '"') . '%',
            $limit
        ), ARRAY_A);

        $bundles = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $bundles[(int) $row['post_id']] = ['meta_id' => (int) $row['meta_id'], 'value' => (string) $row['meta_value']];
        }

        return $bundles;
    }

    /**
     * How many posts carry more than one bundle.
     *
     * @return int The count.
     */
    public function doubledCount(): int {

        global $wpdb;

        return (int) $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(*) FROM (SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = %s GROUP BY post_id HAVING COUNT(*) > 1) doubled",
            AttachmentLock::BUNDLE_META
        ));
    }

    /**
     * Which of these posts carry a bundle, read under the transaction's row locks.
     *
     * @param list<int> $postIds The posts.
     *
     * @return list<int> The ones that carry a bundle.
     */
    public function bundled(array $postIds): array {

        global $wpdb;

        if ($postIds === []) {
            return [];
        }

        $ids = implode(',', array_fill(0, count($postIds), '%d'));

        return array_map('intval', (array) $wpdb->get_col($wpdb->prepare(
            "SELECT post_id FROM {$wpdb->postmeta} WHERE post_id IN ({$ids}) AND meta_key = %s FOR UPDATE",
            array_merge($postIds, [AttachmentLock::BUNDLE_META])
        )));
    }

    /**
     * How many attachments are locked, by one lock or by any.
     *
     * @param string|null $lockId The lock, or null for any.
     *
     * @return int The count.
     */
    public function count(?string $lockId = null): int {

        global $wpdb;

        if ($lockId === null) {
            return (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE meta_key = %s", AttachmentLock::BUNDLE_META));
        }

        return (int) $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE meta_key = %s AND meta_value LIKE %s",
            AttachmentLock::BUNDLE_META,
            $wpdb->esc_like('{"lock":"' . $lockId . '"') . '%'
        ));
    }

    /**
     * The columns and meta rows a lock replaces, locked against other writers until the transaction ends.
     *
     * @param list<int> $attachmentIds The attachments.
     *
     * @return array{posts:array<int,array{guid:string,post_name:string,post_title:string}>,meta:array<int,list<array{meta_id:int,meta_key:string,meta_value:string}>>} By attachment id.
     */
    public function rows(array $attachmentIds): array {

        global $wpdb;

        if ($attachmentIds === []) {
            return ['posts' => [], 'meta' => []];
        }

        $ids   = implode(',', array_fill(0, count($attachmentIds), '%d'));
        $keys  = implode(',', array_fill(0, count(AttachmentLock::META_KEYS), '%s'));
        $posts = $wpdb->get_results($wpdb->prepare("SELECT ID, guid, post_name, post_title FROM {$wpdb->posts} WHERE ID IN ({$ids}) FOR UPDATE", $attachmentIds), ARRAY_A);
        $meta  = $wpdb->get_results($wpdb->prepare(
            "SELECT meta_id, post_id, meta_key, meta_value FROM {$wpdb->postmeta} WHERE post_id IN ({$ids}) AND meta_key IN ({$keys}) ORDER BY meta_id ASC FOR UPDATE",
            array_merge($attachmentIds, AttachmentLock::META_KEYS)
        ), ARRAY_A);

        $rows = ['posts' => [], 'meta' => []];

        foreach (is_array($posts) ? $posts : [] as $post) {
            $rows['posts'][(int) $post['ID']] = ['guid' => (string) $post['guid'], 'post_name' => (string) $post['post_name'], 'post_title' => (string) $post['post_title']];
        }

        foreach (is_array($meta) ? $meta : [] as $row) {
            $rows['meta'][(int) $row['post_id']][] = ['meta_id' => (int) $row['meta_id'], 'meta_key' => (string) $row['meta_key'], 'meta_value' => (string) $row['meta_value']];
        }

        return $rows;
    }

    /**
     * Whether an attachment is locked.
     *
     * @param int $attachmentId The attachment.
     *
     * @return bool True while it carries a lock bundle.
     */
    public static function isLocked(int $attachmentId): bool {

        return $attachmentId > 0 && get_post_meta($attachmentId, AttachmentLock::BUNDLE_META, true) !== '';
    }
}
