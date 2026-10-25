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
 * The attachment id a filter was handed. Core forwards whatever the caller passed, and a TypeError in a hook is a 500 on the page.
 */
final class AttachmentId {

    /**
     * The integer reading of a hook argument, 0 when it has none.
     *
     * @param mixed $value An int, a numeric string, or anything a theme had in a variable.
     *
     * @return int The id, or 0.
     */
    public static function fromValue($value): int {

        return is_numeric($value) ? (int) $value : 0;
    }

    /**
     * The id of an attachment post, 0 when the argument is not one.
     *
     * @param mixed $post A WP_Post, or anything else.
     *
     * @return int The id, or 0.
     */
    public static function fromPost($post): int {

        return is_object($post) && isset($post->ID) ? (int) $post->ID : 0;
    }
}
