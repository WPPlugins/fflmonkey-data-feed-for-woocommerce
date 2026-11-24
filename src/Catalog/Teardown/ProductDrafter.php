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

namespace Fflmonkey\Feed\Catalog\Teardown;

// The status of a row WooCommerce cannot read is written to wp_posts directly; see draftRow().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable PluginCheck.Security.DirectDB

use WC_Product;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\Visibility\HiddenMark;
use Fflmonkey\Feed\Catalog\RemoteImageAttachments;

/**
 * Drafts one plugin-owned product, takes the stop's hidden mark away and releases its CDN attachment rows. Nothing is trashed.
 */
final class ProductDrafter {

    /**
     * @readonly
     *
     * @var RemoteImageAttachments
     */
    private $attachments;

    /**
     * Pairs the drafter with the attachment rows it releases.
     *
     * @param RemoteImageAttachments $attachments The plugin's file-less attachments.
     */
    public function __construct(RemoteImageAttachments $attachments) {

        $this->attachments = $attachments;
    }

    /**
     * Drafts the product through WooCommerce, or through `wp_posts` when WooCommerce cannot read it.
     *
     * @param int $postId The product's post id.
     *
     * @return bool True when the row is a draft with no hidden mark now, read back rather than assumed.
     */
    public function draft(int $postId): bool {

        $product = function_exists('wc_get_product') ? wc_get_product($postId) : null;

        if (!$product instanceof WC_Product) {
            return $this->draftRow($postId);
        }

        // Collected before detaching and forgotten after: forget() keeps anything a product still points at.
        $attachmentIds = array_filter(array_map(
            'intval',
            array_merge([$product->get_image_id()], $product->get_gallery_image_ids())
        ));

        $product->set_image_id(0);
        $product->set_gallery_image_ids([]);
        $product->set_status('draft');
        $product->save();

        delete_post_meta($postId, HiddenMark::META);

        $this->attachments->forget($attachmentIds);

        return self::isDraftedForGood($postId);
    }

    /**
     * Drafts a `product` row WooCommerce cannot build a product from, such as one whose `product_type` term says `variation`.
     *
     * @param int $postId The row's post id.
     *
     * @return bool True when the row is a draft now.
     */
    private function draftRow(int $postId): bool {

        global $wpdb;

        $attachmentIds = $this->attachmentIdsFromMeta($postId);

        delete_post_meta($postId, '_thumbnail_id');
        delete_post_meta($postId, '_product_image_gallery');

        // Straight to wp_posts: the WooCommerce save path is what just failed, and save_post hooks call wc_get_product() too.
        $wpdb->update($wpdb->posts, ['post_status' => 'draft'], ['ID' => $postId], ['%s'], ['%d']);
        delete_post_meta($postId, HiddenMark::META);

        clean_post_cache($postId);

        $this->attachments->forget($attachmentIds);

        $isDrafted = self::isDraftedForGood($postId);

        if ($isDrafted) {
            PluginLog::write('warning', sprintf(
                'Product row %d could not be read as a WooCommerce product; drafted it directly. '
                    . 'Its post type is product but its product_type/data store does not agree: worth '
                    . 'a look after the licence situation is resolved.',
                $postId
            ));
        }

        return $isDrafted;
    }

    /**
     * Whether the row is a draft and no longer carries the stop's hidden mark, so it has left the teardown's page.
     *
     * @param int $postId The row's post id.
     *
     * @return bool True when it is.
     */
    private static function isDraftedForGood(int $postId): bool {

        return get_post_status($postId) === 'draft' && !metadata_exists('post', $postId, HiddenMark::META);
    }

    /**
     * The featured and gallery attachment ids, read from post meta.
     *
     * @param int $postId The row's post id.
     *
     * @return list<int> Attachment ids, zeros dropped.
     */
    private function attachmentIdsFromMeta(int $postId): array {

        $featured = (int) get_post_meta($postId, '_thumbnail_id', true);
        $gallery  = (string) get_post_meta($postId, '_product_image_gallery', true);

        $ids = array_merge(
            [$featured],
            array_map('intval', array_filter(explode(',', $gallery), static function ($entry): bool {

                return trim($entry) !== '';
            }))
        );

        return array_values(array_filter($ids));
    }
}
