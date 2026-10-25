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
 * Reads a pointer's recorded variant map into a rendition list, largest first.
 */
final class RecordedRenditions {

    /**
     * The renditions, largest first; the canonical URL alone when the map records none usable.
     *
     * @param mixed $recorded The variant map as stored in post meta.
     * @param string $canonicalUrl The attachment's source URL.
     * @param mixed $metadata The attachment metadata, for the canonical rendition's dimensions.
     *
     * @return list<array{url:string,width:int,height:int}> The renditions.
     */
    public function largestFirst($recorded, string $canonicalUrl, $metadata): array {

        $renditions = $this->fromRecorded($recorded);

        if ($renditions === []) {
            $renditions = [$this->canonicalOnly($canonicalUrl, $metadata)];
        }

        usort($renditions, static function (array $left, array $right): int {

            return $right['width'] <=> $left['width'];
        });

        return $renditions;
    }

    /**
     * Every usable entry of the map: a rendition without a URL or a width cannot be served or compared.
     *
     * @param mixed $recorded The variant map as stored in post meta.
     *
     * @return list<array{url:string,width:int,height:int}> The usable renditions, in map order.
     */
    private function fromRecorded($recorded): array {

        if (!is_array($recorded)) {
            return [];
        }

        $renditions = [];

        foreach ($recorded as $variant) {
            if (!is_array($variant)) {
                continue;
            }

            $url    = $variant['url'] ?? null;
            $width  = (int) ($variant['width'] ?? 0);
            $height = (int) ($variant['height'] ?? 0);

            if (!is_string($url) || $url === '' || $width <= 0) {
                continue;
            }

            $renditions[] = [
                'url'    => $url,
                'width'  => $width,
                'height' => $height > 0 ? $height : $width,
            ];
        }

        return $renditions;
    }

    /**
     * The canonical URL as the one rendition, at the metadata's dimensions or unbounded when it has none.
     *
     * @param string $canonicalUrl The attachment's source URL.
     * @param mixed $metadata The attachment metadata.
     *
     * @return array{url:string,width:int,height:int} The rendition.
     */
    private function canonicalOnly(string $canonicalUrl, $metadata): array {

        $width  = is_array($metadata) ? (int) ($metadata['width'] ?? 0) : 0;
        $height = is_array($metadata) ? (int) ($metadata['height'] ?? 0) : 0;

        return [
            'url'    => $canonicalUrl,
            'width'  => $width > 0 ? $width : PHP_INT_MAX,
            'height' => $height > 0 ? $height : PHP_INT_MAX,
        ];
    }
}
