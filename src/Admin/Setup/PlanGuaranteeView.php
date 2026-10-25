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
 * The money-back guarantee, as a seal and a line under it.
 */
final class PlanGuaranteeView {

    /**
     * Prints the seal, or nothing when no guarantee is offered.
     *
     * @param int $days How long the guarantee lasts, in days.
     * @param string|null $interval The interval of the plan it covers, `year` or `month`.
     * @param bool $hasTrial Whether the plan it covers starts with a free trial.
     *
     * @return void
     */
    public static function seal(int $days, ?string $interval, bool $hasTrial): void {

        if ($days <= 0 || $interval === null) {
            return;
        }
        ?>
        <div class="guarantee">
            <svg class="guarantee__seal" width="76" height="90" viewBox="0 0 64 76" aria-hidden="true" focusable="false">
                <path class="guarantee__tail" d="M19 48 L13 74 L20 69 L25 75 L30 52Z"/>
                <path class="guarantee__tail" d="M45 48 L51 74 L44 69 L39 75 L34 52Z"/>
                <path class="guarantee__burst" d="M32.0,1.0 L35.6,4.7 L40.0,2.1 L42.5,6.6 L47.5,5.2 L48.7,10.2 L53.9,10.1 L53.8,15.3 L58.8,16.5 L57.4,21.5 L61.9,24.0 L59.3,28.4 L63.0,32.0 L59.3,35.6 L61.9,40.0 L57.4,42.5 L58.8,47.5 L53.8,48.7 L53.9,53.9 L48.7,53.8 L47.5,58.8 L42.5,57.4 L40.0,61.9 L35.6,59.3 L32.0,63.0 L28.4,59.3 L24.0,61.9 L21.5,57.4 L16.5,58.8 L15.3,53.8 L10.1,53.9 L10.2,48.7 L5.2,47.5 L6.6,42.5 L2.1,40.0 L4.7,35.6 L1.0,32.0 L4.7,28.4 L2.1,24.0 L6.6,21.5 L5.2,16.5 L10.2,15.3 L10.1,10.1 L15.3,10.2 L16.5,5.2 L21.5,6.6 L24.0,2.1 L28.4,4.7Z"/>
                <circle class="guarantee__face" cx="32" cy="32" r="22.5"/>
                <circle class="guarantee__ring" cx="32" cy="32" r="19.5"/>
                <text class="guarantee__days" x="32" y="34.5" text-anchor="middle"><?php echo esc_html((string) $days); ?></text>
                <text class="guarantee__unit" x="32" y="44" text-anchor="middle"><?php echo esc_html(_x('DAYS', 'under the number on the guarantee seal', 'fflmonkey-data-feed-for-woocommerce')); ?></text>
            </svg>
            <p class="guarantee__text">
                <strong><?php
                /* translators: %d: the number of days the money-back guarantee lasts. */
                echo esc_html(sprintf(_n('%d-day money-back guarantee', '%d-day money-back guarantee', $days, 'fflmonkey-data-feed-for-woocommerce'), $days));
        ?></strong>
                <span><?php echo esc_html(self::covers($interval, $hasTrial)); ?></span>
            </p>
        </div>
        <?php
    }

    /**
     * Which plan the guarantee covers, and from when.
     *
     * @param string $interval `year` or `month`.
     * @param bool $hasTrial Whether the plan it covers starts with a free trial.
     *
     * @return string The line under the guarantee.
     */
    private static function covers(string $interval, bool $hasTrial): string {

        if ($interval === 'year') {
            return $hasTrial ? __('On the yearly plan, after the trial.', 'fflmonkey-data-feed-for-woocommerce') : __('On the yearly plan.', 'fflmonkey-data-feed-for-woocommerce');
        }

        return $hasTrial ? __('On the monthly plan, after the trial.', 'fflmonkey-data-feed-for-woocommerce') : __('On the monthly plan.', 'fflmonkey-data-feed-for-woocommerce');
    }
}
