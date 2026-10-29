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
 * Connecting your store: where a licence with nothing left to pay for lands, connecting by itself.
 */
final class FinishView {

    /**
     * Prints the screen: the busy card and the finish form the connect script submits at once.
     *
     * @param array<string,mixed> $screen What the screen shows, as SetupScreen builds it from the setup API's answers.
     *
     * @return void
     */
    public static function finish(array $screen): void {

        ConnectView::open(['brand_right' => (string) $screen['email']]);
        LandedCardView::open(LandedState::tone('waiting'), __('Connecting your store', 'fflmonkey-data-feed-for-woocommerce'));
        ?>
            <p><?php esc_html_e('This licence is ready. Connecting your store now.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <form method="POST"
                  action="<?php echo esc_url(ConnectView::postUrl()); ?>"
                  id="ffl-finish-now">
                <?php ConnectView::fields('finish'); ?>
                <noscript>
                    <p><button type="submit" class="button button-primary"><?php esc_html_e('Continue', 'fflmonkey-data-feed-for-woocommerce'); ?></button></p>
                </noscript>
            </form>
        <?php
        LandedCardView::close();
        ConnectView::close();
    }
}
