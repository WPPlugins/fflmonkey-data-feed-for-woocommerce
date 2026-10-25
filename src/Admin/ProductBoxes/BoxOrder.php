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

namespace Fflmonkey\Feed\Admin\ProductBoxes;

/**
 * A user's saved order of the product screen's boxes, with a box placed under Product data until the user moves it. Pure.
 */
final class BoxOrder {

    public const PRODUCT_DATA = 'woocommerce-product-data';

    /**
     * Places a box straight after Product data in the order's column, unless the order already names it.
     *
     * @param mixed $order The saved order: column => comma-separated box ids, or anything else when none is saved.
     * @param string $boxId The box to place.
     *
     * @return mixed The order, changed only when it names Product data and not the box.
     */
    public static function placeUnderProductData($order, string $boxId) {

        if (!is_array($order) || self::names($order, $boxId)) {
            return $order;
        }

        foreach ($order as $column => $ids) {
            if (!is_string($ids)) {
                continue;
            }

            $list     = explode(',', $ids);
            $position = array_search(self::PRODUCT_DATA, $list, true);

            if ($position === false) {
                continue;
            }

            array_splice($list, (int) $position + 1, 0, [$boxId]);
            $order[$column] = implode(',', $list);

            return $order;
        }

        return $order;
    }

    /**
     * Whether any column of the order already names the box.
     *
     * @param array<mixed> $order The saved order.
     * @param string $boxId The box.
     *
     * @return bool True when the user has placed it.
     */
    private static function names(array $order, string $boxId): bool {

        foreach ($order as $ids) {
            if (is_string($ids) && in_array($boxId, explode(',', $ids), true)) {
                return true;
            }
        }

        return false;
    }
}
