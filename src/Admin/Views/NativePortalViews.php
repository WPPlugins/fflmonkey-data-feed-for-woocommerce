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

use Fflmonkey\Feed\Admin\ConnectPage;

/**
 * The mount point the merchant's screens attach to.
 */
final class NativePortalViews {

    /**
     * The frame and the mount element carrying the screens' config as data.
     *
     * @param bool $fillsPage Whether the screens take the whole page on their own background, rather than one screen in another page's column.
     * @param string $mountId The mount element's id.
     * @param string $config The screens' config, already JSON with `<`, `>`, `&` and quotes as \u escapes.
     *
     * @return void
     */
    public static function mount(bool $fillsPage, string $mountId, string $config): void {

        ?>
        <div class="ffl-frame ffl-native<?php echo $fillsPage ? ' ffl-native--fills' : ''; ?>"<?php if ($fillsPage) : ?> style="min-height:calc(100vh - 120px);background:<?php echo esc_attr(ConnectPage::SCREEN_BG); ?>"<?php endif; ?>><div id="<?php echo esc_attr($mountId); ?>" data-ffl-portal="<?php echo esc_attr($config); ?>"></div></div>
        <?php
    }
}
