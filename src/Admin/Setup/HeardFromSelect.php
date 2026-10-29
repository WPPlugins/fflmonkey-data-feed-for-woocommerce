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

namespace Fflmonkey\Feed\Admin\Setup;

/**
 * WooCommerce's select2 (selectWoo), which draws "How did you find FFL Monkey?" on the create-account form.
 */
final class HeardFromSelect {

    /** The handle WooCommerce registers selectWoo under in wp-admin. */
    public const HANDLE = 'selectWoo';

    /**
     * Names selectWoo for the connect script to depend on, when WooCommerce has registered it.
     *
     * @return string[] The handle, or none, and the form keeps its plain select.
     */
    public static function dependency(): array {

        return wp_script_is(self::HANDLE, 'registered') ? [self::HANDLE] : [];
    }
}
