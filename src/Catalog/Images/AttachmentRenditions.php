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
 * A request-long memo of each attachment's CDN URL and renditions.
 */
final class AttachmentRenditions {

    /**
     * @var array<int,string|false> Attachment id => canonical URL, or false for a normal attachment.
     */
    private $urls = [];

    /**
     * @var array<int,list<array{url:string,width:int,height:int}>> Attachment id => renditions, largest first.
     */
    private $renditions = [];

    /**
     * @readonly
     *
     * @var PointerMeta
     */
    private $meta;

    /**
     * @readonly
     *
     * @var RecordedRenditions
     */
    private $recorded;

    /**
     * Wires the meta reader and the map reader.
     *
     * @param PointerMeta $meta Reads the pointer meta.
     * @param RecordedRenditions $recorded Turns the variant map into a rendition list.
     */
    public function __construct(PointerMeta $meta, RecordedRenditions $recorded) {

        $this->meta     = $meta;
        $this->recorded = $recorded;
    }

    /**
     * The canonical CDN URL of an attachment.
     *
     * @param int $attachmentId The attachment's post id.
     *
     * @return string|false The URL, or false for a normal (local) attachment.
     */
    public function canonicalUrl(int $attachmentId) {

        if (array_key_exists($attachmentId, $this->urls)) {
            return $this->urls[$attachmentId];
        }

        return $this->urls[$attachmentId] = $this->meta->sourceUrl($attachmentId);
    }

    /**
     * The renditions of an attachment, largest first.
     *
     * @param int $attachmentId The attachment's post id.
     *
     * @return list<array{url:string,width:int,height:int}> The renditions, or [] for a normal (local) attachment.
     */
    public function largestFirst(int $attachmentId): array {

        if (isset($this->renditions[$attachmentId])) {
            return $this->renditions[$attachmentId];
        }

        $url = $this->canonicalUrl($attachmentId);

        if ($url === false) {
            return $this->renditions[$attachmentId] = [];
        }

        $metadata = wp_get_attachment_metadata($attachmentId);
        $recorded = $this->meta->recordedVariants($attachmentId);

        return $this->renditions[$attachmentId] = $this->recorded->largestFirst($recorded, $url, $metadata);
    }
}
