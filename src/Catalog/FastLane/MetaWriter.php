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

// Table names are $wpdb's own; what is concatenated in a loop is placeholders, every value goes through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Support\Cursor;
use Fflmonkey\Feed\Sync\Supersession;

/**
 * Rewrites the managed meta of a batch in a handful of statements, keyed on meta_id.
 */
final class MetaWriter {

    /** Rows per CASE statement: MySQL evaluates the CASE per matched row. */
    private const ROWS_PER_UPDATE = 250;

    /**
     * Writes every product's new values and high-water mark: existing rows by UPDATE ... CASE, missing rows by one INSERT.
     *
     * @param list<PendingWrite> $pending The batch.
     * @param string $cursor The event's outbox cursor.
     *
     * @return void
     */
    public function write(array $pending, string $cursor): void {

        $updates       = [];
        $inserts       = [];
        $insertsValues = [];

        foreach ($pending as $write) {
            foreach ($this->valuesFor($write, $cursor) as $key => $value) {
                if (!$write->state->hasMeta($key)) {
                    $inserts[]       = '(%d, %s, %s)';
                    $insertsValues[] = $write->postId();
                    $insertsValues[] = $key;
                    $insertsValues[] = $value;

                    continue;
                }

                foreach ($write->state->metaIds[$key] as $metaId) {
                    $updates[$metaId] = $value;
                }
            }
        }

        $this->update($updates);
        $this->insert($inserts, $insertsValues);
    }

    /**
     * The projection's meta plus the high-water mark, which never goes down.
     *
     * @param PendingWrite $write The product.
     * @param string $cursor The event's outbox cursor.
     *
     * @return array<string, string> Values by meta key.
     */
    private function valuesFor(PendingWrite $write, string $cursor): array {

        $values = $write->projection->metaValues();
        $stored = $write->state->metaValue(Supersession::META_LAST_EVENT_ID) ?? '';

        $values[Supersession::META_LAST_EVENT_ID] = $stored === ''
            ? Cursor::canonical($cursor)
            : Cursor::highest($cursor, $stored);

        return $values;
    }

    /**
     * Updates existing rows, a few hundred per statement.
     *
     * @param array<int, string> $updates New values by meta_id.
     *
     * @return void
     */
    private function update(array $updates): void {

        global $wpdb;

        foreach (array_chunk($updates, self::ROWS_PER_UPDATE, true) as $chunk) {
            $cases  = '';
            $params = [];

            foreach ($chunk as $metaId => $value) {
                $cases .= ' WHEN %d THEN %s';
                $params[] = $metaId;
                $params[] = $value;
            }

            $ids = implode(',', array_map('intval', array_keys($chunk)));

            $wpdb->query($wpdb->prepare(
                "UPDATE {$wpdb->postmeta}
                    SET meta_value = CASE meta_id{$cases} END
                  WHERE meta_id IN ({$ids})",
                $params
            ));
        }
    }

    /**
     * Inserts the rows no product had yet, in one statement.
     *
     * @param list<string> $inserts One placeholder group per row.
     * @param list<int|string> $insertsValues The rows' values, in placeholder order.
     *
     * @return void
     */
    private function insert(array $inserts, array $insertsValues): void {

        global $wpdb;

        if ($inserts === []) {
            return;
        }

        $wpdb->query($wpdb->prepare(
            "INSERT INTO {$wpdb->postmeta} (post_id, meta_key, meta_value) VALUES "
                . implode(',', $inserts),
            $insertsValues
        ));
    }
}
