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

use Fflmonkey\Feed\Admin\ConnectPage;
use Fflmonkey\Feed\Admin\RequestedRoute;

/**
 * Where one of FFL Monkey's products opens in Data Feed: its page in the Product feed.
 */
final class DataFeedLink {

    /**
     * The product's page in Data Feed.
     *
     * @param string $canonicalId The product's canonical id.
     *
     * @return string The admin URL.
     */
    public static function forProduct(string $canonicalId): string {

        return add_query_arg(
            [
                'page'                => ConnectPage::SLUG,
                RequestedRoute::PARAM => 'data-feed.product-feed.' . $canonicalId,
            ],
            admin_url('admin.php')
        );
    }
}
