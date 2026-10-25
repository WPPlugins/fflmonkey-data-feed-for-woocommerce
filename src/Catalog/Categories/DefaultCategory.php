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

namespace Fflmonkey\Feed\Catalog\Categories;

use WP_Term;
use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * The store's default product category: `default_product_cat`, when it names a term that exists.
 */
final class DefaultCategory {

    /**
     * Reads the default category's term id.
     *
     * @return int|null The term id, or null when the option is unset or names a term that is gone.
     */
    public static function id(): ?int {

        $termId = (int) get_option('default_product_cat', 0);

        if ($termId <= 0) {
            return null;
        }

        return get_term($termId, CategorySynchronizer::TAXONOMY) instanceof WP_Term ? $termId : null;
    }
}
