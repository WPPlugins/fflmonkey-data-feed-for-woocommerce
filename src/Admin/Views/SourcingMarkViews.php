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

namespace Fflmonkey\Feed\Admin\Views;

/**
 * The small marks in the sourcing box: a distributor's logo, the store's own mark, and an item's photo.
 */
final class SourcingMarkViews {

    /**
     * A distributor's logo; an empty frame of the same size when it has none, so the names line up.
     *
     * @param string $url The logo's URL, or empty.
     * @param string $name The distributor's name.
     * @param string $size sm, md or lg.
     *
     * @return void
     */
    public static function logo(string $url, string $name, string $size): void {

        ?><span class="logo logo-<?php echo esc_attr($size); ?>" title="<?php echo esc_attr($name); ?>"><?php if ($url !== '') : ?><img src="<?php echo esc_url($url); ?>" alt="<?php echo esc_attr($name); ?>"><?php endif; ?></span><?php
    }

    /**
     * The store's mark, for a box the store ships itself.
     *
     * @return void
     */
    public static function storeMark(): void {

        ?><span class="store-mark" title="<?php echo esc_attr__('Your store', 'fflmonkey-data-feed-for-woocommerce'); ?>"><svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M2 3h16l1 5c0 1.3-1 2.3-2.3 2.3-.9 0-1.6-.5-2-1.2-.4.7-1.2 1.2-2.1 1.2s-1.6-.5-2-1.2c-.4.7-1.2 1.2-2.1 1.2s-1.6-.5-2-1.2c-.4.7-1.1 1.2-2 1.2C2 10.3 1 9.3 1 8l1-5zm1 8.6c.4.1.8.2 1.2.2.6 0 1.3-.2 1.8-.5V17h3v-4h2v4h5v-5.7c.5.3 1.2.5 1.8.5.4 0 .8-.1 1.2-.2V18H3v-6.4z"/></svg></span><?php
    }

    /**
     * An item's photo.
     *
     * @param string $url The photo's URL, or empty.
     *
     * @return void
     */
    public static function thumb(string $url): void {

        ?><img class="thumb" src="<?php echo esc_url($url); ?>" alt=""><?php
    }
}
