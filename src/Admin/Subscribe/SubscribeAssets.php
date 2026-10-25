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

namespace Fflmonkey\Feed\Admin\Subscribe;

use Fflmonkey\Feed\Admin\ConnectSetup;
use Fflmonkey\Feed\Admin\Setup\ConnectStylesheet;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The connect screens' stylesheet and script, for the Subscribe screens of a connected store, which the page only knows it draws once FFL Monkey has answered.
 */
final class SubscribeAssets {

    private const SCRIPT = 'assets/js/connect.js';

    /**
     * Prints the stylesheet where the screen starts, and queues the script for the footer, its wait asking the renewal poll.
     *
     * @return void
     */
    public static function print(): void {

        ConnectStylesheet::print();

        $dir = plugin_dir_path(PLUGIN_FILE);

        if (!is_readable($dir . self::SCRIPT)) {
            return;
        }

        wp_enqueue_script(ConnectSetup::SCRIPT_HANDLE, plugins_url(self::SCRIPT, PLUGIN_FILE), [], (string) filemtime($dir . self::SCRIPT), true);
        wp_localize_script(ConnectSetup::SCRIPT_HANDLE, 'fflmonkeyFeedConnect', [
            'ajaxUrl'          => admin_url('admin-ajax.php'),
            'pollAction'       => RenewalPoll::ACTION,
            'socialPollAction' => '',
            'nonce'            => wp_create_nonce(RenewalPoll::ACTION),
            'messages'         => [],
        ]);
    }
}
