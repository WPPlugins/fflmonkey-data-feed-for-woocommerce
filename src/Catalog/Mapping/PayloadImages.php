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
 * Reads a product's photographs out of a catalog payload: one entry per distinct image, the primary first.
 */
final class PayloadImages {

    /**
     * @var PayloadImageVariants
     */
    private $variants;

    /**
     * Wires the reader for each photograph's renditions.
     *
     * @param PayloadImageVariants $variants Reads one image entry's `variants` map.
     */
    public function __construct(PayloadImageVariants $variants) {

        $this->variants = $variants;
    }

    /**
     * The distinct photographs with exactly one flagged primary, that one first and the rest in payload order.
     *
     * @param mixed $images The raw `images` list.
     *
     * @return list<array{url:string,primary:bool,placeholder:bool,content_sha:string|null,width:int|null,height:int|null,variants:array<string,array{url:string,width:int|null,height:int|null}>}> The photographs.
     */
    public function read($images): array {

        if (!is_array($images)) {
            return [];
        }

        $photographs = $this->distinctPhotographs($images);

        if ($photographs === []) {
            return [];
        }

        return $this->primaryFirst($photographs);
    }

    /**
     * Every well-formed entry, deduplicated on `content_sha`, or on the URL when there is none.
     *
     * @param array<mixed> $images The raw `images` list.
     *
     * @return list<array<string,mixed>> The photographs, in payload order.
     */
    private function distinctPhotographs(array $images): array {

        $photographs = [];
        $seen        = [];

        foreach ($images as $image) {
            if (!is_array($image)) {
                continue;
            }

            $url = $image['url'] ?? null;

            if (!is_string($url) || trim($url) === '') {
                continue;
            }

            $url        = trim($url);
            $contentSha = PayloadScalar::stringOrNull($image['content_sha'] ?? null);
            $identity   = $contentSha ?? $url;

            if (isset($seen[$identity])) {
                continue;
            }

            $seen[$identity] = true;
            $photographs[]   = $this->photograph($image, $url, $contentSha);
        }

        return $photographs;
    }

    /**
     * One photograph: its URL, flags, source dimensions and renditions.
     *
     * @param array<string,mixed> $image The raw image entry.
     * @param string $url The entry's trimmed URL.
     * @param string|null $contentSha The entry's content hash, or null.
     *
     * @return array<string,mixed> The photograph.
     */
    private function photograph(array $image, string $url, ?string $contentSha): array {

        return [
            'url'         => $url,
            'primary'     => ($image['primary'] ?? false) === true,
            'placeholder' => ($image['placeholder'] ?? false) === true,
            'content_sha' => $contentSha,
            'width'       => PayloadScalar::intOrNull($image['width'] ?? null),
            'height'      => PayloadScalar::intOrNull($image['height'] ?? null),
            'variants'    => $this->variants->read($image['variants'] ?? null, $url, $image),
        ];
    }

    /**
     * The first flagged primary moved to the front with every other flag cleared; the first entry is promoted when none is flagged.
     *
     * @param list<array<string,mixed>> $photographs At least one photograph.
     *
     * @return list<array<string,mixed>> The photographs, primary first.
     */
    private function primaryFirst(array $photographs): array {

        $primaryIndex = $this->firstPrimaryIndex($photographs) ?? 0;

        foreach ($photographs as $index => $photograph) {
            $photographs[$index]['primary'] = ($index === $primaryIndex);
        }

        $primary = $photographs[$primaryIndex];
        unset($photographs[$primaryIndex]);

        return array_values(array_merge([$primary], array_values($photographs)));
    }

    /**
     * The index of the first photograph flagged primary.
     *
     * @param list<array<string,mixed>> $photographs The photographs.
     *
     * @return int|null The index, or null when none is flagged.
     */
    private function firstPrimaryIndex(array $photographs): ?int {

        foreach ($photographs as $index => $photograph) {
            if ($photograph['primary']) {
                return $index;
            }
        }

        return null;
    }
}
