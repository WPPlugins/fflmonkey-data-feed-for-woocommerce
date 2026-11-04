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

namespace Fflmonkey\Feed\Catalog\Images;

// Table names are $wpdb's own properties and every value travels through prepare().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders
// phpcs:disable PluginCheck.Security.DirectDB

/**
 * Looks up the attachment that already points at a photograph, by content sha first and by URL second.
 */
final class AttachmentFinder {

    /**
     * What the batch being written already asked, or null outside a batch.
     *
     * @var PrimedAttachments|null
     */
    private $primed;

    /**
     * Asks once about every photograph a batch of catalog rows names, so its writes need not search post meta photograph by photograph.
     *
     * @param list<array<string,mixed>> $payloads The catalog rows.
     *
     * @return void
     */
    public function prime(array $payloads): void {

        $keys = PrimedAttachments::keysIn($payloads);

        $this->primed = new PrimedAttachments(
            $keys['shas'],
            $keys['urls'],
            $this->findManyByMeta(PointerMeta::CONTENT_SHA, $keys['shas']),
            $this->findManyByMeta(PointerMeta::SOURCE_URL, $keys['urls'])
        );
    }

    /**
     * Ends the batch: from here every lookup asks the database again.
     *
     * @return void
     */
    public function forgetPrimed(): void {

        $this->primed = null;
    }

    /**
     * Tells the batch about an attachment just created for a photograph.
     *
     * @param string|null $contentSha The photograph's content sha, when it has one.
     * @param string $url The canonical CDN URL.
     * @param int $attachmentId The new attachment.
     *
     * @return void
     */
    public function remember(?string $contentSha, string $url, int $attachmentId): void {

        if ($this->primed !== null) {
            $this->primed->remember($contentSha, $url, $attachmentId);
        }
    }

    /**
     * Finds the attachment for a photograph.
     *
     * @param string $url The canonical CDN URL.
     * @param string|null $contentSha The backend's content sha, when the payload carries one.
     *
     * @return int|null The attachment id, or null when the store has none for it.
     */
    public function find(string $url, ?string $contentSha = null): ?int {

        if ($this->primed !== null && $this->primed->canAnswer($contentSha, $url)) {
            $primedId = $this->primed->attachmentFor($contentSha, $url);

            if ($primedId === null || get_post_type($primedId) === 'attachment') {
                return $primedId;
            }
        }

        if ($contentSha !== null && $contentSha !== '') {
            $bySha = $this->findByMeta(PointerMeta::CONTENT_SHA, $contentSha);

            if ($bySha !== null) {
                return $bySha;
            }
        }

        return $this->findByUrl($url);
    }

    /**
     * Finds the attachment for a canonical URL.
     *
     * @param string $url The canonical CDN URL.
     *
     * @return int|null The attachment id, or null when the store has none for it.
     */
    public function findByUrl(string $url): ?int {

        return $this->findByMeta(PointerMeta::SOURCE_URL, $url);
    }

    /**
     * Finds the first attachment whose meta holds a value.
     *
     * @param string $key The meta key.
     * @param string $value The meta value.
     *
     * @return int|null The attachment id, or null when none matches.
     */
    private function findByMeta(string $key, string $value): ?int {

        global $wpdb;

        $attachmentId = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT pm.post_id
                   FROM {$wpdb->postmeta} pm
                   INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id
                  WHERE pm.meta_key = %s
                    AND pm.meta_value = %s
                    AND p.post_type = 'attachment'
                  LIMIT 1",
                $key,
                $value
            )
        );

        return $attachmentId === null ? null : (int) $attachmentId;
    }

    /**
     * Finds the lowest attachment holding each of these meta values, in one query.
     *
     * @param string $key The meta key.
     * @param list<string> $values The meta values.
     *
     * @return array<string,int> The attachment id per value found.
     */
    private function findManyByMeta(string $key, array $values): array {

        if ($values === []) {
            return [];
        }

        global $wpdb;

        $placeholders = implode(',', array_fill(0, count($values), '%s'));

        $rows = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT pm.meta_value AS value, MIN(pm.post_id) AS post_id
                   FROM {$wpdb->postmeta} pm
                   INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id
                  WHERE pm.meta_key = %s
                    AND pm.meta_value IN ({$placeholders})
                    AND p.post_type = 'attachment'
                  GROUP BY pm.meta_value",
                array_merge([$key], $values)
            ),
            ARRAY_A
        );

        $found = [];

        foreach (is_array($rows) ? $rows : [] as $row) {
            $found[(string) $row['value']] = (int) $row['post_id'];
        }

        return $found;
    }
}
