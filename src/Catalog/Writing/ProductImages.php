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

namespace Fflmonkey\Feed\Catalog\Writing;

use Fflmonkey\Feed\Catalog\MappedProduct;
use Fflmonkey\Feed\Catalog\RemoteImageAttachments;
use Fflmonkey\Feed\Catalog\ImageLock\ImageLockGate;

/**
 * Points a product at its CDN images and lets go of the attachments a replaced photograph leaves behind.
 */
final class ProductImages {

    /**
     * @var RemoteImageAttachments|null
     */
    private $attachments;

    /**
     * Wires the attachment store.
     *
     * @param RemoteImageAttachments|null $attachments Finds or creates the CDN attachments; made on demand when null.
     */
    public function __construct(?RemoteImageAttachments $attachments = null) {

        $this->attachments = $attachments;
    }

    /**
     * Asks once about every photograph a batch of catalog rows names.
     *
     * @param list<array<string,mixed>> $payloads The catalog rows.
     *
     * @return void
     */
    public function primeLookups(array $payloads): void {

        $this->attachmentStore()->primeLookups($payloads);
    }

    /**
     * Ends the batch: from here every lookup asks the database again.
     *
     * @return void
     */
    public function forgetPrimedLookups(): void {

        $this->attachmentStore()->forgetPrimedLookups();
    }

    /**
     * Sets the featured image and the gallery, unless the product has no images or a filter opted the store out.
     *
     * @param int $postId The product's post id.
     * @param MappedProduct $mapped The product, with its images.
     *
     * @return void
     */
    public function apply(int $postId, MappedProduct $mapped): void {

        if ($mapped->images === []) {
            return;
        }

        if (!apply_filters('fflmonkey_feed_attach_images', true, $mapped)) {
            return;
        }

        if ((new ImageLockGate())->defers($mapped->canonicalId)) {
            return;
        }

        $attachments = $this->attachmentStore();

        // Read before the featured image is replaced.
        $previous = $this->attachedIds($postId);

        $result = $attachments->attach($mapped, $postId);

        if ($result['featured'] !== null) {
            // Not set_post_thumbnail(): it deletes a featured image that renders nothing, as ours do while withheld.
            update_post_meta($postId, '_thumbnail_id', $result['featured']);
        }

        update_post_meta($postId, '_product_image_gallery', implode(',', $result['gallery']));

        $attachments->forget(array_diff($previous, $this->attachedIdsIn($result)));
    }

    /**
     * The attachment store, made on first use and kept, so a batch's lookups reach every product in it.
     *
     * @return RemoteImageAttachments
     */
    private function attachmentStore(): RemoteImageAttachments {

        $this->attachments = $this->attachments ?? new RemoteImageAttachments();

        return $this->attachments;
    }

    /**
     * The attachment ids a product currently points at: featured plus gallery.
     *
     * @param int $postId The product's post id.
     *
     * @return list<int>
     */
    private function attachedIds(int $postId): array {

        $ids = [(int) get_post_thumbnail_id($postId)];

        foreach (explode(',', (string) get_post_meta($postId, '_product_image_gallery', true)) as $id) {
            $ids[] = (int) trim($id);
        }

        return array_values(array_unique(array_filter($ids, static function (int $id): bool {

            return $id > 0;
        })));
    }

    /**
     * The attachment ids an attach result points at.
     *
     * @param array{featured:int|null,gallery:list<int>} $result What attach() answered.
     *
     * @return list<int>
     */
    private function attachedIdsIn(array $result): array {

        return array_values(array_filter(array_merge(
            [$result['featured']],
            $result['gallery']
        ), static function ($id): bool {

            return is_int($id) && $id > 0;
        }));
    }
}
