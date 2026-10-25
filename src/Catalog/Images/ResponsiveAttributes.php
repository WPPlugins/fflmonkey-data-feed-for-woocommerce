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
 * The srcset and sizes attributes of a rendered img, built from the CDN renditions.
 */
final class ResponsiveAttributes {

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
     * Wires the size reader and the picker.
     *
     * @param RequestedWidth $requestedWidth Reads the width a size stands for.
     * @param RenditionPicker $picker Picks the rendition that fits it.
     */
    public function __construct(RequestedWidth $requestedWidth, RenditionPicker $picker) {

        $this->requestedWidth = $requestedWidth;
        $this->picker         = $picker;
    }

    /**
     * Sets srcset from the renditions, and sizes only when the theme set none.
     *
     * @param array<string,string> $attributes The img attributes so far.
     * @param list<array{url:string,width:int,height:int}> $renditions The renditions, largest first.
     * @param mixed $size The size the img was requested at.
     *
     * @return array<string,string> The attributes with srcset, and sizes where missing.
     */
    public function apply(array $attributes, array $renditions, $size): array {

        $candidates = [];

        // Keyed by width, so two renditions of one width are one candidate.
        foreach ($renditions as $rendition) {
            $candidates[$rendition['width']] = $rendition['url'] . ' ' . $rendition['width'] . 'w';
        }

        $attributes['srcset'] = implode(', ', $candidates);

        if (($attributes['sizes'] ?? '') === '') {
            $chosen = $this->picker->pick($renditions, $this->requestedWidth->fromSize($size));

            $attributes['sizes'] = sprintf('(max-width: %1$dpx) 100vw, %1$dpx', $chosen['width']);
        }

        return $attributes;
    }
}
