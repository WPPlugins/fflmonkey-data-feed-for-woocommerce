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

use Fflmonkey\Feed\Catalog\ImageLock\AttachmentLock;

/**
 * The post meta that makes a file-less attachment point at the CDN.
 */
final class PointerMeta {

    /** The canonical (largest) CDN URL, what `full` resolves to. */
    public const SOURCE_URL = '_fflmonkey_image_source_url';

    /** Every rendition, as `{variant: {url, width, height}}`. */
    public const VARIANTS = '_fflmonkey_image_variants';

    /** The backend's sha256 of the image bytes, the dedupe key. */
    public const CONTENT_SHA = '_fflmonkey_image_content_sha';

    /**
     * Reads the canonical CDN URL of an attachment.
     *
     * @param int $attachmentId The attachment's post id.
     *
     * @return string|false The URL, or false for an attachment that is not a CDN pointer.
     */
    public function sourceUrl(int $attachmentId) {

        $url = get_post_meta($attachmentId, self::SOURCE_URL, true);

        return is_string($url) && $url !== '' ? $url : false;
    }

    /**
     * Reads the recorded variant map of an attachment.
     *
     * @param int $attachmentId The attachment's post id.
     *
     * @return mixed The meta value as stored, normally a map of renditions.
     */
    public function recordedVariants(int $attachmentId) {

        return get_post_meta($attachmentId, self::VARIANTS, true);
    }

    /**
     * Is this attachment one the plugin created? A merchant's own upload carries no source URL.
     *
     * @param int $attachmentId The attachment's post id.
     *
     * @return bool True for a CDN pointer, locked or not.
     */
    public function isPointer(int $attachmentId): bool {

        return get_post_meta($attachmentId, self::SOURCE_URL, true) !== '' || get_post_meta($attachmentId, AttachmentLock::BUNDLE_META, true) !== '';
    }

    /**
     * Writes the pointer meta of a newly created attachment.
     *
     * @param int $attachmentId The attachment's post id.
     * @param string $url The canonical CDN URL.
     * @param array<string,array{url:string,width:int|null,height:int|null}> $variants The rendition map.
     * @param string|null $contentSha The backend's content sha, when the payload carries one.
     *
     * @return void
     */
    public function record(int $attachmentId, string $url, array $variants, ?string $contentSha): void {

        update_post_meta($attachmentId, self::SOURCE_URL, $url);
        update_post_meta($attachmentId, self::VARIANTS, $variants);

        if ($contentSha !== null) {
            update_post_meta($attachmentId, self::CONTENT_SHA, $contentSha);
        }
    }

    /**
     * Brings the pointer meta of an existing attachment up to date; the backend adds renditions to published images.
     *
     * @param int $attachmentId The attachment's post id.
     * @param string $url The canonical CDN URL.
     * @param array<string,array{url:string,width:int|null,height:int|null}> $variants The rendition map.
     * @param string|null $contentSha The backend's content sha, when the payload carries one.
     *
     * @return void
     */
    public function refresh(int $attachmentId, string $url, array $variants, ?string $contentSha): void {

        update_post_meta($attachmentId, self::VARIANTS, $variants);
        update_post_meta($attachmentId, self::SOURCE_URL, $url);

        if ($contentSha !== null) {
            update_post_meta($attachmentId, self::CONTENT_SHA, $contentSha);
        }
    }
}
