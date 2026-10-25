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
 * Picks the smallest rendition that covers a requested width, or the largest when none does.
 */
final class RenditionPicker {

    /**
     * Picks a rendition.
     *
     * @param list<array{url:string,width:int,height:int}> $renditions The candidates, largest first.
     * @param int|null $requestedWidth The width asked for, or null for the full size.
     *
     * @return array{url:string,width:int,height:int} The rendition to serve.
     */
    public function pick(array $renditions, ?int $requestedWidth): array {

        if ($requestedWidth === null || $requestedWidth <= 0) {
            return $renditions[0];
        }

        $chosen = $renditions[0];

        // Largest first, so the last rendition that still covers the request is the smallest.
        foreach ($renditions as $rendition) {
            if ($rendition['width'] >= $requestedWidth) {
                $chosen = $rendition;
            }
        }

        return $chosen;
    }
}
