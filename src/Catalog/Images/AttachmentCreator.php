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

use Fflmonkey\Feed\Support\PluginLog;

/**
 * Creates the file-less attachment row for one photograph: no bytes, only a pointer at the CDN.
 */
final class AttachmentCreator {

    /**
     * @readonly
     *
     * @var PointerMeta
     */
    private $meta;

    /**
     * @readonly
     *
     * @var RemoteFile
     */
    private $file;

    /**
     * Wires the meta writer and the URL reader.
     *
     * @param PointerMeta $meta Writes the pointer meta.
     * @param RemoteFile $file Reads path, filename and MIME type off the URL.
     */
    public function __construct(PointerMeta $meta, RemoteFile $file) {

        $this->meta = $meta;
        $this->file = $file;
    }

    /**
     * Inserts the attachment and its meta.
     *
     * @param array{url:string,width:int|null,height:int|null,variants:array<string,array{url:string,width:int|null,height:int|null}>} $image The photograph.
     * @param int $postId The product the attachment belongs to.
     * @param string $altText The product name, used as title and alt text.
     * @param string|null $contentSha The backend's content sha, when the payload carries one.
     *
     * @return int|null The attachment id, or null when WordPress refused the insert.
     */
    public function create(array $image, int $postId, string $altText, ?string $contentSha): ?int {

        $url      = $image['url'];
        $filename = $this->file->filename($url);

        $attachmentId = wp_insert_attachment(
            [
                'post_title'     => $altText !== '' ? $altText : $filename,
                'post_name'      => sanitize_title($filename),
                'post_mime_type' => $this->file->mimeType($url),
                'post_status'    => 'inherit',
                'post_content'   => '',
                'guid'           => $url,
            ],
            false,
            $postId
        );

        if (is_wp_error($attachmentId) || $attachmentId === 0) {
            PluginLog::write('warning', sprintf('Could not create remote attachment for %s', $url));

            return null;
        }

        $attachmentId = (int) $attachmentId;

        $this->meta->record($attachmentId, $url, $image['variants'], $contentSha);

        update_post_meta($attachmentId, '_wp_attached_file', $this->file->attachedFile($url));

        // Dimensions come from the payload; `sizes` indexes local files and stays empty.
        wp_update_attachment_metadata($attachmentId, [
            'width'  => $image['width'] ?? 0,
            'height' => $image['height'] ?? 0,
            'file'   => $this->file->attachedFile($url),
            'sizes'  => [],
        ]);

        if ($altText !== '') {
            update_post_meta($attachmentId, '_wp_attachment_image_alt', $altText);
        }

        return $attachmentId;
    }
}
