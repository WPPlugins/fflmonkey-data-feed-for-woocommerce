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

namespace Fflmonkey\Feed\Sync;

// Table names are $wpdb's own; what is interpolated is placeholders, every value goes through prepare(); the marks are read past the object cache on purpose.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Events\Event;
use Fflmonkey\Feed\Support\Cursor;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Catalog\ProductLocator;

/**
 * The per-product high-water mark `_fflmonkey_last_event_id`: an event at or below it is stale and is skipped.
 */
final class Supersession {

    public const META_LAST_EVENT_ID = '_fflmonkey_last_event_id';

    /**
     * @readonly
     *
     * @var ProductLocator
     */
    private $locator;

    /**
     * Wires the lookup.
     *
     * @param ProductLocator|null $locator Resolves a canonical id to its post, or null for the default.
     */
    public function __construct(?ProductLocator $locator = null) {

        $this->locator = $locator ?? new ProductLocator();
    }

    /**
     * Whether applying this event would move its product backwards. False for a product the store does not have yet.
     *
     * @param Event $event The event.
     *
     * @return bool
     */
    public function isStale(Event $event): bool {

        $productId = $event->productId();

        if ($productId === null) {
            return false;
        }

        $lastApplied = $this->lastAppliedFor($productId);

        if ($lastApplied === null) {
            return false;
        }

        return Cursor::isStale($event->cursor, $lastApplied);
    }

    /**
     * The mark on a canonical product.
     *
     * @param int $canonicalId The canonical product id.
     *
     * @return string|null The cursor last applied, or null when the product is unknown or carries no mark.
     */
    public function lastAppliedFor(int $canonicalId): ?string {

        $postId = $this->locator->findByCanonicalId($canonicalId);

        if ($postId === null) {
            return null;
        }

        $value = get_post_meta($postId, self::META_LAST_EVENT_ID, true);

        return is_string($value) && $value !== '' ? $value : null;
    }

    /**
     * Each post's mark, read from the table rather than the object cache.
     *
     * @param list<int> $postIds The posts.
     *
     * @return array<int, string> The mark by post id; a post without one is absent.
     */
    public function marksFor(array $postIds): array {

        global $wpdb;

        if ($postIds === []) {
            return [];
        }

        $placeholders = implode(',', array_fill(0, count($postIds), '%d'));

        $rows = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT post_id, meta_value FROM {$wpdb->postmeta} WHERE meta_key = %s AND post_id IN ({$placeholders})",
                array_merge([self::META_LAST_EVENT_ID], array_map('intval', $postIds))
            ),
            ARRAY_A
        );

        $marks = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $marks[(int) $row['post_id']] = (string) $row['meta_value'];
        }

        return $marks;
    }

    /**
     * Raises the mark on a post to this cursor; a lower cursor never lowers it.
     *
     * @param int $postId The post.
     * @param string $cursor The cursor just applied.
     *
     * @return void
     */
    public function advance(int $postId, string $cursor): void {

        $current = get_post_meta($postId, self::META_LAST_EVENT_ID, true);
        $next    = is_string($current) && $current !== ''
            ? Cursor::highest($cursor, $current)
            : Cursor::canonical($cursor);

        update_post_meta($postId, self::META_LAST_EVENT_ID, $next);
    }

    /**
     * Counts skipped stale work. The fast lane counts per product, so the count is a parameter.
     *
     * @param int $count How many were skipped.
     *
     * @return void
     */
    public function recordSkipped(int $count = 1): void {

        if ($count < 1) {
            return;
        }

        $current = (int) get_option(Settings::OPTION_SKIPPED_STALE, 0);
        update_option(Settings::OPTION_SKIPPED_STALE, $current + $count, false);
    }

    /**
     * How many stale events or products were skipped so far.
     *
     * @return int The count.
     */
    public function skippedCount(): int {

        return (int) get_option(Settings::OPTION_SKIPPED_STALE, 0);
    }
}
