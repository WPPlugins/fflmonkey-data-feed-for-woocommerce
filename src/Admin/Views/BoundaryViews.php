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
use Fflmonkey\Feed\Admin\Setup\ConnectView;
use Fflmonkey\Feed\Admin\Setup\LandedState;
use Fflmonkey\Feed\Admin\Setup\LandedCardView;

/**
 * The licence pages: a refusal from the licence check, or no answer, as the landed card with the product beside the brand.
 */
final class BoundaryViews {

    /**
     * A refusal: the title, the line, then the next step the state has, and the code to quote.
     *
     * @param array{state: string, title: string, line: string, has_advice: bool, code: string, page: string} $card The state, its words, whether the advice applies, the support code (or '') and this page's address.
     *
     * @return void
     */
    public static function refusal(array $card): void {

        ConnectView::open(['brand_right' => '', 'product' => true, 'fit' => true]);
        LandedCardView::open(LandedState::tone($card['state']), $card['title']);
        ?>
            <p><?php echo esc_html($card['line']); ?></p>
        <?php
        self::nextStep($card);

        if ($card['state'] !== 'other_product') {
            self::codeLine($card['code']);
        }

        LandedCardView::close();
        ConnectView::close();
    }

    /**
     * No answer: the outage is not a licence problem, a way to try again, what failed with its reference, and the code to quote.
     *
     * @param string $failure What failed, with the reference it was logged under.
     * @param string $page This page's address.
     * @param string $code The code the failure's report earned, or ''.
     *
     * @return void
     */
    public static function unreachable(string $failure, string $page, string $code): void {

        ConnectView::open(['brand_right' => '', 'product' => true, 'fit' => true]);
        LandedCardView::open(LandedState::tone('unreachable'), __('Cannot reach FFL Monkey', 'fflmonkey-data-feed-for-woocommerce'));
        ?>
            <p><?php esc_html_e('Your catalogue and settings are untouched. This is a connection problem between your store and our servers, not a problem with your licence.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <p><a class="button button-primary" href="<?php echo esc_url($page); ?>"><?php esc_html_e('Try again', 'fflmonkey-data-feed-for-woocommerce'); ?></a></p>
        <?php
        LandedCardView::muted($failure);
        self::codeLine($code);
        LandedCardView::close();
        ConnectView::close();
    }

    /**
     * The code to quote to support, as the card's last line of small print.
     *
     * @param string $code The code, or '' to print nothing.
     *
     * @return void
     */
    private static function codeLine(string $code): void {

        if ($code === '') {
            return;
        }

        /* translators: %s: the support code, such as 4F2A-9XKM. */
        LandedCardView::muted(sprintf(__('Code: %s', 'fflmonkey-data-feed-for-woocommerce'), $code));
    }

    /**
     * The step the refusal leaves the merchant: set the store up again, a sentence of advice, or Reconnect.
     *
     * @param array{state: string, has_advice: bool, page: string} $card The state, whether the advice applies and this page's address.
     *
     * @return void
     */
    private static function nextStep(array $card): void {

        switch ($card['state']) {
            case 'not_recognised':
                ?>
            <p><a class="button button-primary" href="<?php echo esc_url($card['page']); ?>"><?php esc_html_e('Set this store up again', 'fflmonkey-data-feed-for-woocommerce'); ?></a></p>
                <?php

                return;
            case 'other_store':
                if ($card['has_advice']) {
                    ?>
            <p><?php esc_html_e('A staging copy can stay disconnected. If your store has moved to a new domain, contact support and we will move the licence with it.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
                    <?php
                }

                return;
            case 'not_active':
                ?>
            <p><?php esc_html_e('Contact support from the Support button to sort it out. Nothing needs reinstalling.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
                <?php

                return;
            case 'other_product':
                self::reconnectForm();

                return;
        }
    }

    /**
     * Reconnect: forgets the credentials, so the page opens on setup to choose a Data Feed licence.
     *
     * @return void
     */
    private static function reconnectForm(): void {

        ?>
            <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
                <?php wp_nonce_field(ConnectPage::ACTION_KEY); ?>
                <input type="hidden" name="action" value="<?php echo esc_attr(ConnectPage::ACTION_KEY); ?>">
                <input type="hidden" name="do" value="reconnect">
                <p><button type="submit" class="button button-primary"><?php esc_html_e('Reconnect', 'fflmonkey-data-feed-for-woocommerce'); ?></button></p>
            </form>
        <?php
    }
}
