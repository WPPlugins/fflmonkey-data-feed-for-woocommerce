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

namespace Fflmonkey\Feed\Catalog;

use Fflmonkey\Feed\Catalog\Images\RemoteFile;
use Fflmonkey\Feed\Catalog\Images\PointerMeta;
use Fflmonkey\Feed\Catalog\Images\AttachmentFinder;
use Fflmonkey\Feed\Catalog\Images\AttachmentReaper;
use Fflmonkey\Feed\Catalog\Images\AttachmentUpsert;
use Fflmonkey\Feed\Catalog\Images\AttachmentCreator;
use Fflmonkey\Feed\Catalog\Images\AttachmentReferences;

/**
 * Attaches catalog images to a product as CDN pointers, never downloading them, and reaps its own unreferenced ones.
 */
final class RemoteImageAttachments {

    public const META_SOURCE_URL = PointerMeta::SOURCE_URL;

    public const META_VARIANTS = PointerMeta::VARIANTS;

    public const META_CONTENT_SHA = PointerMeta::CONTENT_SHA;

    /**
     * @readonly
     *
     * @var AttachmentFinder
     */
    private $finder;

    /**
     * @readonly
     *
     * @var AttachmentUpsert
     */
    private $upsert;

    /**
     * @readonly
     *
     * @var AttachmentReaper
     */
    private $reaper;

    /**
     * Wires the lookup, the find-or-create and the reaper.
     */
    public function __construct() {

        $meta = new PointerMeta();

        $this->finder = new AttachmentFinder();
        $this->upsert = new AttachmentUpsert($this->finder, $meta, new AttachmentCreator($meta, new RemoteFile()));
        $this->reaper = new AttachmentReaper($meta, new AttachmentReferences());
    }

    /**
     * Asks once about every photograph a batch of catalog rows names.
     *
     * @param list<array<string,mixed>> $payloads The catalog rows.
     *
     * @return void
     */
    public function primeLookups(array $payloads): void {

        $this->finder->prime($payloads);
    }

    /**
     * Ends the batch: from here every lookup asks the database again.
     *
     * @return void
     */
    public function forgetPrimedLookups(): void {

        $this->finder->forgetPrimed();
    }

    /**
     * Points a product at its images: the first primary becomes the featured image, the rest the gallery.
     *
     * @param MappedProduct $mapped The product, with its images.
     * @param int $postId The product's post id.
     *
     * @return array{featured:int|null,gallery:list<int>} The attachment ids to set.
     */
    public function attach(MappedProduct $mapped, int $postId): array {

        $featured = null;
        $gallery  = [];

        foreach ($mapped->images as $image) {
            $attachmentId = $this->upsert->ensure($image, $postId, $mapped->name);

            if ($attachmentId === null) {
                continue;
            }

            if ($image['primary'] && $featured === null) {
                $featured = $attachmentId;
                continue;
            }

            $gallery[] = $attachmentId;
        }

        return ['featured' => $featured, 'gallery' => $gallery];
    }

    /**
     * Deletes the plugin's own attachments among these that no product references any more.
     *
     * @param iterable<int> $attachmentIds The candidates.
     *
     * @return void
     */
    public function forget(iterable $attachmentIds): void {

        $this->reaper->forget($attachmentIds);
    }

    /**
     * Finds the attachment for a photograph, by content sha first and by URL second.
     *
     * @param string $url The canonical CDN URL.
     * @param string|null $contentSha The backend's content sha, when the payload carries one.
     *
     * @return int|null The attachment id, or null when the store has none for it.
     */
    public function find(string $url, ?string $contentSha = null): ?int {

        return $this->finder->find($url, $contentSha);
    }

    /**
     * Finds the attachment for a canonical URL.
     *
     * @param string $url The canonical CDN URL.
     *
     * @return int|null The attachment id, or null when the store has none for it.
     */
    public function findByUrl(string $url): ?int {

        return $this->finder->findByUrl($url);
    }
}
