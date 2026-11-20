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
 * Locks one batch of the plugin's attachments, then of its products, in one transaction: each one's stored values into an encrypted bundle, then neutral values.
 */
final class LockBatch {

    /** @var LockedAttachments */
    private $attachments;

    /** @var RowWriter */
    private $writer;

    /** @var LockCrypto */
    private $crypto;

    /**
     * Wires the reads, the writes and the encryption.
     *
     * @param LockedAttachments $attachments The attachments.
     * @param RowWriter $writer The writes.
     * @param LockCrypto $crypto The encryption.
     */
    public function __construct(LockedAttachments $attachments, RowWriter $writer, LockCrypto $crypto) {

        $this->attachments = $attachments;
        $this->writer      = $writer;
        $this->crypto      = $crypto;
    }

    /**
     * Locks the next batch.
     *
     * @param string $key The one-time key.
     * @param string $lockId The lock.
     * @param int $limit At most this many attachments.
     * @param string $home The site's home address, for the neutral guid.
     *
     * @return int How many it listed, locked now or found locked by another run; 0 when none was left.
     *
     * @throws Throwable When the database refuses, after rolling back.
     */
    public function lock(string $key, string $lockId, int $limit, string $home): int {

        $batch = Transaction::run(function () use ($key, $lockId, $limit, $home): array {

            $ids = $this->attachments->unlocked($limit);

            if ($ids === []) {
                $ids = $this->attachments->unlockedProducts($limit);

                return ['listed' => count($ids), 'locked' => $this->products($ids, $key, $lockId)];
            }

            return ['listed' => count($ids), 'locked' => $this->attachmentBatch($ids, $key, $lockId, $home)];
        });

        $this->writer->forgetCached($batch['locked']);

        return $batch['listed'];
    }

    /**
     * Locks attachments, their columns and meta, skipping any a bundle reached first.
     *
     * @param list<int> $ids The attachments.
     * @param string $key The one-time key.
     * @param string $lockId The lock.
     * @param string $home The site's home address.
     *
     * @return list<int> The attachments locked.
     */
    private function attachmentBatch(array $ids, string $key, string $lockId, string $home): array {

        $rows    = $this->attachments->rows($ids);
        $taken   = array_flip($this->attachments->bundled($ids));
        $bundles = [];
        $posts   = [];
        $meta    = [];

        foreach ($rows['posts'] as $id => $post) {
            if (isset($taken[$id])) {
                continue;
            }

            $stored       = $rows['meta'][$id] ?? [];
            $neutral      = AttachmentLock::neutral($id, $post, $stored, $home);
            $bundles[$id] = $this->envelope($key, $lockId, AttachmentLock::bundle($post, $stored));
            $posts[$id]   = $neutral['post'];
            $meta += $neutral['meta'];
        }

        $this->writer->addBundles($bundles);
        $this->writer->posts($posts);
        $this->writer->meta($meta);

        return array_keys($posts);
    }

    /**
     * Locks products' photograph addresses, skipping any a bundle reached first.
     *
     * @param list<int> $ids The products.
     * @param string $key The one-time key.
     * @param string $lockId The lock.
     *
     * @return list<int> The products locked.
     */
    private function products(array $ids, string $key, string $lockId): array {

        $rows    = $this->attachments->productRows($ids);
        $taken   = array_flip($this->attachments->bundled($ids));
        $bundles = [];
        $meta    = [];

        foreach ($rows as $id => $stored) {
            if (isset($taken[$id])) {
                continue;
            }

            $bundles[$id] = $this->envelope($key, $lockId, AttachmentLock::bundle(null, $stored));
            $meta += AttachmentLock::neutralProduct($stored);
        }

        $this->writer->addBundles($bundles);
        $this->writer->meta($meta);

        return array_keys($bundles);
    }

    /**
     * One bundle meta value: the lock and the encrypted values.
     *
     * @param string $key The one-time key.
     * @param string $lockId The lock.
     * @param string $plain The bundle's plain text.
     *
     * @return string The JSON stored in the bundle meta.
     */
    private function envelope(string $key, string $lockId, string $plain): string {

        return (string) wp_json_encode(['lock' => $lockId, 'box' => $this->crypto->encrypt($key, $plain)]);
    }
}
