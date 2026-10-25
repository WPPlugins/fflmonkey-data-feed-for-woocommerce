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

use Fflmonkey\Feed\Admin\Orders\Sourcing\AnswerWords;

/**
 * The answer the sourcing box opens on: the total with shipping, what the store keeps, the verdict, and when it was quoted.
 */
final class SourcingAnswerViews {

    /**
     * The answer for a plan.
     *
     * @param array{total: string, keep: string, verdict: string, more: string, savings: string, unknown_shipments: int} $answer The answer rows.
     * @param string $quotedAt When the backend read the costs, ISO 8601.
     * @param bool $isPinned Whether the shop manager chose a distributor for a line.
     * @param bool $isPinIgnored Whether a distributor the shop manager chose could not be kept.
     *
     * @return void
     */
    public static function answer(array $answer, string $quotedAt, bool $isPinned, bool $isPinIgnored = false): void {

        ?>
        <div class="answer"<?php echo $isPinned ? ' data-fflmonkey-sourcing-pinned' : ''; ?>>
            <div>
                <div class="answer-total" data-fflmonkey-sourcing-total><b><?php echo esc_html($answer['total']); ?></b><?php echo esc_html__('with shipping', 'fflmonkey-data-feed-for-woocommerce'); ?><?php if ($answer['keep'] !== '') : ?><span class="keep"><?php
                    /* translators: %s: what the store keeps, in dollars. */
                    echo esc_html(sprintf(__('you keep %s', 'fflmonkey-data-feed-for-woocommerce'), $answer['keep']));
                    ?></span><?php endif; ?></div>
                <?php self::verdict($answer); ?>
                <?php if ($isPinIgnored) : ?>
                    <div class="answer-off"><?php echo esc_html(AnswerWords::pinIgnored()); ?></div>
                <?php endif; ?>
            </div>
            <?php self::quote($quotedAt); ?>
        </div>
        <?php
    }

    /**
     * The answer when no line can be bought today.
     *
     * @param string $quotedAt When the backend read the costs, ISO 8601.
     *
     * @return void
     */
    public static function noPlan(string $quotedAt): void {

        ?>
        <div class="answer">
            <div>
                <div class="answer-sub"><?php echo esc_html__('No selected distributor can fill any line of this order today.', 'fflmonkey-data-feed-for-woocommerce'); ?></div>
            </div>
            <?php self::quote($quotedAt); ?>
        </div>
        <?php
    }

    /**
     * The line under the total, with Back to the cheapest when the plan costs more.
     *
     * @param array{verdict: string, more: string, savings: string, unknown_shipments: int} $answer The answer rows.
     *
     * @return void
     */
    private static function verdict(array $answer): void {

        if (!AnswerWords::isOff($answer)) {
            ?>
            <div class="answer-sub"><?php echo esc_html(AnswerWords::verdict($answer)); ?></div>
            <?php

            return;
        }

        ?>
        <div class="answer-off"><?php echo esc_html(AnswerWords::verdict($answer)); ?><button class="button-link" type="button" data-fflmonkey-sourcing-cheapest><?php echo esc_html__('Back to the cheapest', 'fflmonkey-data-feed-for-woocommerce'); ?></button></div>
        <?php
    }

    /**
     * When the plan was quoted, and Refresh.
     *
     * @param string $quotedAt When the backend read the costs, ISO 8601.
     *
     * @return void
     */
    private static function quote(string $quotedAt): void {

        $time = strtotime($quotedAt);

        ?>
        <div class="quote"><?php if ($time !== false) : ?><?php
            /* translators: %s: a time of day. */
            echo esc_html(sprintf(__('Quoted at %s', 'fflmonkey-data-feed-for-woocommerce'), wp_date((string) get_option('time_format'), $time)));
            ?><?php endif; ?><button class="button button-small" type="button" data-fflmonkey-sourcing-refresh><?php echo esc_html__('Refresh', 'fflmonkey-data-feed-for-woocommerce'); ?></button></div>
        <?php
    }
}
