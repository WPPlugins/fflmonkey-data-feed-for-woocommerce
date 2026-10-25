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

/**
 * Deletes the plugin's own attachments that no product shows any more. A file-less attachment frees no disk, only a row.
 */
final class AttachmentReaper {

    /**
     * @readonly
     *
     * @var PointerMeta
     */
    private $meta;

    /**
     * @readonly
     *
     * @var AttachmentReferences
     */
    private $references;

    /**
     * Wires the two guards.
     *
     * @param PointerMeta $meta Tells the plugin's attachments from the merchant's.
     * @param AttachmentReferences $references Tells a shared attachment from an orphaned one.
     */
    public function __construct(PointerMeta $meta, AttachmentReferences $references) {

        $this->meta       = $meta;
        $this->references = $references;
    }

    /**
     * Deletes every listed attachment that is the plugin's own and that no product references.
     *
     * @param iterable<int> $attachmentIds The candidates.
     *
     * @return void
     */
    public function forget(iterable $attachmentIds): void {

        foreach ($attachmentIds as $attachmentId) {
            $attachmentId = (int) $attachmentId;

            if ($attachmentId <= 0) {
                continue;
            }

            if (!$this->meta->isPointer($attachmentId)) {
                continue;
            }

            if ($this->references->isReferencedByAnyProduct($attachmentId)) {
                continue;
            }

            wp_delete_attachment($attachmentId, true);
        }
    }
}
