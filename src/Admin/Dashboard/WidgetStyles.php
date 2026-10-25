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

namespace Fflmonkey\Feed\Admin\Dashboard;

/**
 * The widget's stylesheet, printed inline on the Dashboard.
 */
final class WidgetStyles {

    public const HANDLE = 'fflmonkey-feed-dashboard-widget';

    public const CSS = '#fflmonkey_data_feed .ffl-w__status{display:flex;align-items:center;gap:7px;margin:0 0 10px}'
        . '#fflmonkey_data_feed .ffl-w__dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#2271b1}'
        . '#fflmonkey_data_feed .ffl-w__dot.is-ok{background:#00a32a}'
        . '#fflmonkey_data_feed .ffl-w__nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 10px}'
        . '#fflmonkey_data_feed .ffl-w__nums.is-four{grid-template-columns:repeat(2,minmax(0,1fr))}'
        . '#fflmonkey_data_feed .ffl-w__nums div{padding:8px 9px;background:#f6f7f7}'
        . '#fflmonkey_data_feed .ffl-w__nums b{display:block;font-size:19px;line-height:1.2}'
        . '#fflmonkey_data_feed .ffl-w__nums span{font-size:11.5px;color:#50575e}'
        . '#fflmonkey_data_feed .ffl-w__cap{margin:0;font-size:11.5px;color:#646970}'
        . '#fflmonkey_data_feed .ffl-w__spark{display:block;width:100%;height:34px;margin:2px 0 4px}'
        . '#fflmonkey_data_feed .ffl-w__sales{display:flex;justify-content:space-between;gap:8px;margin:8px 0 0;padding-top:8px;border-top:1px solid #dcdcde;font-size:12.5px}'
        . '#fflmonkey_data_feed .ffl-w__sales span:last-child{white-space:nowrap}'
        . '#fflmonkey_data_feed .ffl-w__sales b{font-size:15px}'
        . '#fflmonkey_data_feed .ffl-w__alert{margin:0 0 10px;padding:8px 10px;border-left:4px solid #dba617;background:#fcf9e8;font-size:12.5px}'
        . '#fflmonkey_data_feed .ffl-w__alert ul{margin:4px 0 4px 16px;list-style:disc}'
        . '#fflmonkey_data_feed .ffl-w__note{margin:8px 0 0;font-size:12.5px;color:#50575e}'
        . '#fflmonkey_data_feed .ffl-w__foot{margin:12px 0 0;display:flex;align-items:center;gap:10px}';

    /**
     * Registers and prints the stylesheet on the Dashboard.
     *
     * @return void
     */
    public static function enqueue(): void {

        wp_register_style(self::HANDLE, false, [], defined('Fflmonkey\Feed\VERSION') ? \Fflmonkey\Feed\VERSION : null);
        wp_enqueue_style(self::HANDLE);
        wp_add_inline_style(self::HANDLE, self::CSS);
    }
}
