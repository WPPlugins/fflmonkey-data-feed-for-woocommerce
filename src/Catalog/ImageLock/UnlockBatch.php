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

use Throwable;
use Fflmonkey\Feed\Support\Transaction;

/**
 * Restores one batch of locked attachments in one transaction: the stored values back, byte for byte, and the bundles deleted.
 */
final class UnlockBatch {

    /** @var LockedAttachments */
    private $attachments;

    /** @var RowWriter */
    private $writer;

    /** @var LockCrypto */
    private $crypto;

    /**
     * Wires the reads, the writes and the decryption.
     *
     * @param LockedAttachments $attachments The attachments.
     * @param RowWriter $writer The writes.
     * @param LockCrypto $crypto The decryption.
     */
    public function __construct(LockedAttachments $attachments, RowWriter $writer, LockCrypto $crypto) {

        $this->attachments = $attachments;
        $this->writer      = $writer;
        $this->crypto      = $crypto;
    }

    /**
     * Restores the next batch of one lock; a post carrying more than one bundle stays locked.
     *
     * @param string $key The one-time key.
     * @param string $lockId The lock.
     * @param int $limit At most this many attachments.
     *
     * @return array{restored:int,unreadable:int} How many were restored, and how many bundles did not open.
     *
     * @throws Throwable When the database refuses, after rolling back.
     */
    public function unlock(string $key, string $lockId, int $limit): array {

        $bundles   = $this->attachments->bundles($lockId, $limit);
        $originals = [];

        foreach ($bundles as $id => $bundle) {
            $envelope = json_decode($bundle['value'], true);
            $original = AttachmentLock::original(is_array($envelope) && is_string($envelope['box'] ?? null) ? $this->crypto->decrypt($key, $envelope['box']) : null);

            if ($original !== null) {
                $originals[$id] = $original + ['bundle_meta_id' => $bundle['meta_id']];
            }
        }

        if ($originals !== []) {
            $this->restore($originals);
        }

        return ['restored' => count($originals), 'unreadable' => count($bundles) - count($originals)];
    }

    /**
     * Writes the originals back and deletes their bundles.
     *
     * @param array<int,array<string,mixed>> $originals Attachment id to its original values and bundle row.
     *
     * @return void
     *
     * @throws Throwable When the database refuses, after rolling back.
     */
    private function restore(array $originals): void {

        Transaction::run(function () use ($originals): void {

            $posts       = [];
            $meta        = [];
            $productMeta = [];
            $bundle      = [];

            foreach ($originals as $id => $original) {
                $bundle[] = (int) $original['bundle_meta_id'];

                if ($original['post'] !== null) {
                    $posts[$id] = $original['post'];
                }

                foreach ($original['meta'] as $row) {
                    if ($original['post'] === null) {
                        $productMeta[$row['meta_id']] = $row['meta_value'];

                        continue;
                    }

                    $meta[$row['meta_id']] = $row['meta_value'];
                }
            }

            $this->writer->posts($posts);
            $this->writer->meta($meta);
            $this->writer->meta($productMeta, AttachmentLock::PRODUCT_NEUTRAL);
            $this->writer->deleteMeta($bundle);
        });

        $this->writer->forgetCached(array_keys($originals));
    }
}
