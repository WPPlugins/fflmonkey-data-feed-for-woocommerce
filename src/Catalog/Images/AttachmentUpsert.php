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
 * Finds the attachment for one photograph and refreshes its pointer meta, or creates it.
 */
final class AttachmentUpsert {

    /**
     * @readonly
     *
     * @var AttachmentFinder
     */
    private $finder;

    /**
     * @readonly
     *
     * @var PointerMeta
     */
    private $meta;

    /**
     * @readonly
     *
     * @var AttachmentCreator
     */
    private $creator;

    /**
     * Wires the lookup, the meta writer and the row creator.
     *
     * @param AttachmentFinder $finder Finds an attachment already pointing at the photograph.
     * @param PointerMeta $meta Refreshes the pointer meta of a found attachment.
     * @param AttachmentCreator $creator Creates the attachment when none is found.
     */
    public function __construct(AttachmentFinder $finder, PointerMeta $meta, AttachmentCreator $creator) {

        $this->finder  = $finder;
        $this->meta    = $meta;
        $this->creator = $creator;
    }

    /**
     * The attachment for a photograph, found or created.
     *
     * @param array{url:string,primary:bool,placeholder?:bool,content_sha?:string|null,width:int|null,height:int|null,variants:array<string,array{url:string,width:int|null,height:int|null}>} $image The photograph.
     * @param int $postId The product the attachment belongs to.
     * @param string $altText The product name.
     *
     * @return int|null The attachment id, or null when the photograph has no URL or the insert failed.
     */
    public function ensure(array $image, int $postId, string $altText): ?int {

        $url = $image['url'];

        if ($url === '') {
            return null;
        }

        $contentSha = isset($image['content_sha']) && is_string($image['content_sha']) ? $image['content_sha'] : null;
        $existing   = $this->finder->find($url, $contentSha);

        if ($existing !== null) {
            $this->meta->refresh($existing, $url, $image['variants'], $contentSha);

            return $existing;
        }

        $created = $this->creator->create($image, $postId, $altText, $contentSha);

        if ($created !== null) {
            $this->finder->remember($contentSha, $url, $created);
        }

        return $created;
    }
}
