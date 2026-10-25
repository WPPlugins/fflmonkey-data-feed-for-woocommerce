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

namespace Fflmonkey\Feed\Catalog\Mapping;

/**
 * Reads one photograph's size renditions out of a catalog image entry, widest first.
 */
final class PayloadImageVariants {

    /**
     * The usable renditions ordered by width, or a single `full` rendition at the photograph's own URL when there are none.
     *
     * @param mixed $variants The raw `variants` map.
     * @param string $canonicalUrl The photograph's own URL.
     * @param array<string,mixed> $image The raw image entry, whose dimensions the fallback carries.
     *
     * @return array<string,array{url:string,width:int|null,height:int|null}> Renditions keyed by the backend's variant name.
     */
    public function read($variants, string $canonicalUrl, array $image): array {

        $renditions = $this->renditions($variants);

        if ($renditions === []) {
            return ['full' => $this->rendition($canonicalUrl, $image)];
        }

        return $this->widestFirst($renditions);
    }

    /**
     * Every variant with a string name and a non-blank URL, in payload order.
     *
     * @param mixed $variants The raw `variants` map.
     *
     * @return array<string,array{url:string,width:int|null,height:int|null}> The renditions.
     */
    private function renditions($variants): array {

        if (!is_array($variants)) {
            return [];
        }

        $renditions = [];

        foreach ($variants as $name => $variant) {
            if (!is_string($name) || !is_array($variant)) {
                continue;
            }

            $url = $variant['url'] ?? null;

            if (!is_string($url) || trim($url) === '') {
                continue;
            }

            $renditions[$name] = $this->rendition(trim($url), $variant);
        }

        return $renditions;
    }

    /**
     * One rendition: a URL and the dimensions its entry reports.
     *
     * @param string $url The rendition's URL.
     * @param array<string,mixed> $entry The raw entry holding `width` and `height`.
     *
     * @return array{url:string,width:int|null,height:int|null} The rendition.
     */
    private function rendition(string $url, array $entry): array {

        return [
            'url'    => $url,
            'width'  => PayloadScalar::intOrNull($entry['width'] ?? null),
            'height' => PayloadScalar::intOrNull($entry['height'] ?? null),
        ];
    }

    /**
     * The renditions ordered by width, widest first, a missing width counting as zero.
     *
     * @param array<string,array{url:string,width:int|null,height:int|null}> $renditions The renditions, keyed by name.
     *
     * @return array<string,array{url:string,width:int|null,height:int|null}> The same renditions, reordered.
     */
    private function widestFirst(array $renditions): array {

        uasort($renditions, static function (array $left, array $right): int {

            return ($right['width'] ?? 0) <=> ($left['width'] ?? 0);
        });

        return $renditions;
    }
}
