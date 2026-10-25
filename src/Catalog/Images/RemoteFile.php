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
 * What a CDN URL says about the file it names: path, filename, attached-file path and MIME type.
 */
final class RemoteFile {

    /**
     * The URL's path, or the whole URL when it has none.
     *
     * @param string $url The CDN URL.
     *
     * @return string The path.
     */
    public function path(string $url): string {

        return (string) (wp_parse_url($url, PHP_URL_PATH) ?: basename($url));
    }

    /**
     * The file's name.
     *
     * @param string $url The CDN URL.
     *
     * @return string The last path segment.
     */
    public function filename(string $url): string {

        return basename($this->path($url));
    }

    /**
     * The `_wp_attached_file` value: a relative path under `ffl-cdn/`, never read for I/O.
     *
     * @param string $url The CDN URL.
     *
     * @return string The relative path.
     */
    public function attachedFile(string $url): string {

        return 'ffl-cdn/' . ltrim($this->path($url), '/');
    }

    /**
     * The MIME type the extension implies, `image/webp` when it implies nothing.
     *
     * @param string $url The CDN URL.
     *
     * @return string The MIME type.
     */
    public function mimeType(string $url): string {

        $extension = strtolower(pathinfo($this->path($url), PATHINFO_EXTENSION));

        switch ($extension) {
            case 'webp':
                return 'image/webp';
            case 'png':
                return 'image/png';
            case 'gif':
                return 'image/gif';
            case 'avif':
                return 'image/avif';
            case 'jpg':
            case 'jpeg':
                return 'image/jpeg';
            default:
                return 'image/webp';
        }
    }
}
