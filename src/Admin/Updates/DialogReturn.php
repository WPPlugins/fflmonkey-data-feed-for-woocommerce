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

namespace Fflmonkey\Feed\Admin\Updates;

use Fflmonkey\Feed\Admin\ConnectPage;

/**
 * Where an update dialog's form returns: the screen it was on, else the Data Feed page.
 */
final class DialogReturn {

    /**
     * The referring screen, or the Data Feed page.
     *
     * @return string The address.
     */
    public static function address(): string {

        $referer = wp_get_referer();

        if (is_string($referer) && $referer !== '') {
            return $referer;
        }

        return add_query_arg(['page' => ConnectPage::SLUG], admin_url('admin.php'));
    }
}
