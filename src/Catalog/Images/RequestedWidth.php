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
 * The width WordPress asks for: an explicit [width, height], or a registered size name read live.
 */
final class RequestedWidth {

    /** The sizes WordPress keeps in options; every other size is in the global add_image_size() fills. */
    private const CORE_SIZES = ['thumbnail', 'medium', 'medium_large', 'large'];

    /**
     * The requested width, or null when there is no basis for one (`full`, an unknown name, a malformed pair).
     *
     * @param mixed $size A registered size name, or [width, height].
     *
     * @return int|null The width in pixels, or null.
     */
    public function fromSize($size): ?int {

        if (is_array($size)) {
            return isset($size[0]) && is_numeric($size[0]) ? (int) $size[0] : null;
        }

        if (!is_string($size) || $size === '') {
            return null;
        }

        if ($size === 'full') {
            return null;
        }

        return $this->registeredWidth($size);
    }

    /**
     * The width a registered size name stands for.
     *
     * @param string $size The size name.
     *
     * @return int|null The width, or null when the name is unknown or its width is unset.
     */
    private function registeredWidth(string $size): ?int {

        if (in_array($size, self::CORE_SIZES, true)) {
            $width = (int) get_option($size . '_size_w');

            return $width > 0 ? $width : null;
        }

        $additional = $GLOBALS['_wp_additional_image_sizes'] ?? [];

        if (is_array($additional) && isset($additional[$size]['width'])) {
            $width = (int) $additional[$size]['width'];

            return $width > 0 ? $width : null;
        }

        return null;
    }
}
