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

namespace Fflmonkey\Feed\Catalog\Writing;

/**
 * Turns WordPress's automatic kses filtering off around a save; the fields are sanitised before they reach it.
 */
final class KsesSuspension {

    /**
     * @var bool
     */
    private $isSuspended = false;

    /**
     * Removes the kses filters when WordPress has them on.
     *
     * @return void
     */
    public function suspend(): void {

        if (has_filter('title_save_pre', 'wp_filter_kses') === false) {
            return;
        }

        kses_remove_filters();

        $this->isSuspended = true;
    }

    /**
     * Puts the kses filters back when suspend() removed them.
     *
     * @return void
     */
    public function restore(): void {

        if (!$this->isSuspended) {
            return;
        }

        kses_init_filters();

        $this->isSuspended = false;
    }
}
