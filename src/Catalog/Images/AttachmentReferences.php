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
// phpcs:disable WordPress.DB.PreparedSQL
// phpcs:disable PluginCheck.Security.DirectDB

/**
 * Answers whether any product still shows an attachment, as its featured image or in its gallery.
 */
final class AttachmentReferences {

    /**
     * Does any product reference the attachment?
     *
     * @param int $attachmentId The attachment's post id.
     *
     * @return bool True when a thumbnail or a gallery still lists it.
     */
    public function isReferencedByAnyProduct(int $attachmentId): bool {

        global $wpdb;

        // The gallery is a comma-separated list; FIND_IN_SET does not match 12 inside 112.
        $found = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT pm.post_id
                   FROM {$wpdb->postmeta} pm
                  WHERE (pm.meta_key = '_thumbnail_id' AND pm.meta_value = %d)
                     OR (pm.meta_key = '_product_image_gallery' AND FIND_IN_SET(%d, pm.meta_value))
                  LIMIT 1",
                $attachmentId,
                $attachmentId
            )
        );

        return $found !== null;
    }
}
