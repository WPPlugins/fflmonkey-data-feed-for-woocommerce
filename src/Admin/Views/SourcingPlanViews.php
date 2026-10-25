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

use Fflmonkey\Feed\Support\ErrorReference;

/**
 * The order's sourcing box: the shell its script loads into, the loaded box, and its failure.
 */
final class SourcingPlanViews {

    /**
     * The shell the script loads the box into.
     *
     * @param int $orderId The order.
     *
     * @return void
     */
    public static function shell(int $orderId): void {

        ?>
        <div class="fflmonkey-sourcing" data-fflmonkey-sourcing data-order-id="<?php echo (int) $orderId; ?>" aria-live="polite">
            <p class="fflmonkey-sourcing__status"><?php echo esc_html__('Asking FFL Monkey which distributors carry these items…', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        </div>
        <?php
    }

    /**
     * The loaded box: the answer, one line per item, and how it ships.
     *
     * @param array{quoted_at: string, is_pinned: bool, is_pin_ignored: bool, answer: array<string,mixed>|null, lines: list<array<string,mixed>>, ships: array<string,mixed>|null} $rows The rows.
     *
     * @return void
     */
    public static function panel(array $rows): void {

        if ($rows['answer'] === null) {
            SourcingAnswerViews::noPlan($rows['quoted_at']);
        } else {
            SourcingAnswerViews::answer($rows['answer'], $rows['quoted_at'], $rows['is_pinned'], $rows['is_pin_ignored']);
        }

        if ($rows['lines'] !== []) {
            SourcingItemViews::items($rows['lines']);
        }

        if ($rows['ships'] !== null) {
            SourcingShipsViews::ships($rows['ships']);
        }
    }

    /**
     * The box when the backend could not answer: why, and Try again.
     *
     * @param string|null $licenseState The licence's state when the backend refused it, else null.
     * @param string $reference The reference the failure was logged under, or ''.
     *
     * @return void
     */
    public static function failed(?string $licenseState, string $reference = ''): void {

        $message = ErrorReference::appendTo($licenseState === null
            ? __('The distributors could not be loaded. FFL Monkey did not answer.', 'fflmonkey-data-feed-for-woocommerce')
            : __('The distributors cannot be listed while your Data Feed licence is not active.', 'fflmonkey-data-feed-for-woocommerce'), $reference);

        ?>
        <p class="fflmonkey-sourcing__status"><?php echo esc_html($message); ?></p>
        <p><button type="button" class="button" data-fflmonkey-sourcing-refresh><?php echo esc_html__('Try again', 'fflmonkey-data-feed-for-woocommerce'); ?></button></p>
        <?php
    }
}
