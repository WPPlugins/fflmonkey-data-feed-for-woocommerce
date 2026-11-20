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

use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\Images\PointerMeta;
use Fflmonkey\Feed\Catalog\Images\AttachmentId;
use Fflmonkey\Feed\Catalog\Images\RequestedWidth;
use Fflmonkey\Feed\Catalog\Images\RenditionPicker;
use Fflmonkey\Feed\Catalog\Images\RecordedRenditions;
use Fflmonkey\Feed\Catalog\ImageLock\LockedAttachments;
use Fflmonkey\Feed\Catalog\Images\AttachmentRenditions;
use Fflmonkey\Feed\Catalog\Images\ResponsiveAttributes;

/**
 * Resolves CDN pointer attachments at render time, serving the rendition that fits the requested size, and none
 * while the licence is suspended or canceled or the attachment is locked.
 */
final class RemoteImageFilters {

    /**
     * @readonly
     *
     * @var AttachmentRenditions
     */
    private $renditions;

    /**
     * @readonly
     *
     * @var RequestedWidth
     */
    private $requestedWidth;

    /**
     * @readonly
     *
     * @var RenditionPicker
     */
    private $picker;

    /**
     * @readonly
     *
     * @var ResponsiveAttributes
     */
    private $responsive;

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $licenseState;

    /**
     * Wires the memo, the size reader, the picker, the srcset builder and the licence state.
     *
     * @param LicenseState|null $licenseState The store's recorded licence state, or the stored one.
     */
    public function __construct(?LicenseState $licenseState = null) {

        $this->renditions     = new AttachmentRenditions(new PointerMeta(), new RecordedRenditions());
        $this->requestedWidth = new RequestedWidth();
        $this->picker         = new RenditionPicker();
        $this->responsive     = new ResponsiveAttributes($this->requestedWidth, $this->picker);
        $this->licenseState   = $licenseState ?? new LicenseState();
    }

    /**
     * Hooks the places WordPress resolves an attachment to a URL.
     *
     * @return void
     */
    public function register(): void {

        // Nearly every render path goes through image_downsize(); wp_get_attachment_url() is the full size by definition.
        add_filter('image_downsize', [$this, 'downsize'], 10, 3);
        add_filter('wp_get_attachment_url', [$this, 'attachmentUrl'], 10, 2);

        // Core builds no srcset for a src outside the uploads directory, so the img attributes carry ours.
        add_filter('wp_get_attachment_image_attributes', [$this, 'imageAttributes'], 10, 3);
        add_filter('wp_calculate_image_srcset', [$this, 'suppressLocalSrcset'], 10, 5);

        // The last word on every image source: none for a CDN pointer while the licence is suspended or canceled.
        add_filter('wp_get_attachment_image_src', [$this, 'withheldSource'], 10, 2);
    }

    /**
     * Answers `image_downsize` with the rendition that fits, or declines for a normal attachment or an id with no integer reading.
     *
     * @param mixed $downsize The short-circuit value from an earlier filter.
     * @param mixed $attachmentId The attachment id, or whatever the caller passed.
     * @param mixed $size A registered size name, or [width, height].
     *
     * @return array{0:string,1:int,2:int,3:bool}|mixed The URL, width, height and whether it is a resized version; or the incoming value.
     */
    public function downsize($downsize, $attachmentId, $size) {

        $attachmentId = AttachmentId::fromValue($attachmentId);

        if ($attachmentId <= 0) {
            return $downsize;
        }

        $renditions = $this->renditions->largestFirst($attachmentId);

        if ($renditions === [] || $this->isWithheld()) {
            return $downsize;
        }

        $chosen = $this->picker->pick($renditions, $this->requestedWidth->fromSize($size));

        // Anything smaller than the full size is a resized version, or WordPress treats a thumbnail as the original.
        $isIntermediate = $chosen['url'] !== $renditions[0]['url'];

        return [$chosen['url'], $chosen['width'], $chosen['height'], $isIntermediate];
    }

    /**
     * Answers `wp_get_attachment_url` with the canonical CDN URL, false while the licence is suspended or canceled,
     * or leaves a normal attachment's URL alone.
     *
     * @param mixed $url The URL core built, normally a string.
     * @param mixed $attachmentId The attachment id, int or numeric string.
     *
     * @return mixed The CDN URL, false for a CDN pointer while the licence is suspended or canceled, or the incoming value.
     */
    public function attachmentUrl($url, $attachmentId) {

        $attachmentId = AttachmentId::fromValue($attachmentId);

        if ($attachmentId <= 0) {
            return $url;
        }

        if (LockedAttachments::isLocked($attachmentId)) {
            return false;
        }

        $remote = $this->renditions->canonicalUrl($attachmentId);

        if ($remote === false) {
            return $url;
        }

        return $this->isWithheld() ? false : $remote;
    }

    /**
     * Answers `wp_get_attachment_image_src` with no image for a CDN pointer while the licence is suspended or canceled.
     *
     * @param mixed $image The source core resolved: [url, width, height, is_intermediate], or false.
     * @param mixed $attachmentId The attachment id, or whatever the caller passed.
     *
     * @return mixed False for a CDN pointer while the licence is suspended or canceled, the incoming source otherwise.
     */
    public function withheldSource($image, $attachmentId) {

        $attachmentId = AttachmentId::fromValue($attachmentId);

        if ($attachmentId <= 0) {
            return $image;
        }

        if (LockedAttachments::isLocked($attachmentId)) {
            return false;
        }

        if (!$this->isWithheld()) {
            return $image;
        }

        return $this->renditions->largestFirst($attachmentId) === [] ? $image : false;
    }

    /**
     * Gives a rendered img a srcset of the CDN renditions, when there is more than one to choose from.
     *
     * @param array<string,string> $attributes The img attributes so far.
     * @param mixed $attachment The attachment post.
     * @param mixed $size The size the img was requested at.
     *
     * @return array<string,string> The attributes, with srcset and sizes for a CDN pointer.
     */
    public function imageAttributes(array $attributes, $attachment, $size): array {

        $attachmentId = AttachmentId::fromPost($attachment);

        if ($attachmentId === 0) {
            return $attributes;
        }

        $renditions = $this->renditions->largestFirst($attachmentId);

        if (count($renditions) < 2) {
            return $attributes;
        }

        return $this->responsive->apply($attributes, $renditions, $size);
    }

    /**
     * Drops the srcset candidates core derives from local files, which a CDN pointer has none of.
     *
     * @param mixed $sources The candidates core built.
     * @param mixed $sizeArray The requested [width, height].
     * @param mixed $imageSrc The img src.
     * @param mixed $imageMeta The attachment metadata.
     * @param mixed $attachmentId The attachment id, or whatever the caller passed.
     *
     * @return array<mixed> An empty list for a CDN pointer, the incoming candidates otherwise.
     */
    public function suppressLocalSrcset($sources, $sizeArray, $imageSrc, $imageMeta, $attachmentId) {

        $attachmentId = AttachmentId::fromValue($attachmentId);

        if ($attachmentId <= 0) {
            return $sources;
        }

        return $this->renditions->largestFirst($attachmentId) === [] ? $sources : [];
    }

    /**
     * Whether the CDN images are withheld: the licence is recorded suspended or canceled.
     *
     * @return bool True while the licence is suspended or canceled.
     */
    private function isWithheld(): bool {

        return $this->licenseState->isStopped();
    }
}
