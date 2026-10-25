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
 * WordPress's own admin notices, as the plugin prints them.
 */
final class NoticeViews {

    /**
     * A red notice that cannot be dismissed: a bold headline, then the body.
     *
     * @param string $headline The first sentence, in bold.
     * @param string $body The rest, which may carry links and code.
     *
     * @return void
     */
    public static function error(string $headline, string $body): void {

        ?>
        <div class="notice notice-error"><p><strong><?php echo esc_html($headline); ?></strong> <?php echo wp_kses_post($body); ?></p></div>
        <?php
    }

    /**
     * An amber notice printed in place, where a screen would otherwise be.
     *
     * @param string $message The one sentence it says.
     *
     * @return void
     */
    public static function inlineWarning(string $message): void {

        ?>
        <div class="notice notice-warning inline"><p><?php echo esc_html($message); ?></p></div>
        <?php
    }
}
