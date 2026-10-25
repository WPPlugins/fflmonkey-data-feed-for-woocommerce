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
 * The sourcing box on an order: the table of lines and the notes under it.
 */
final class OrderFulfillmentBoxViews {

    /**
     * The lines, one row each: item, UPC, source, quantity, today's cost and what the buyer paid.
     *
     * @param list<array{name: string, upc: string, source: string, qty: int, cost: string, total: string}> $rows The rows, ready to print.
     *
     * @return void
     */
    public static function table(array $rows): void {

        ?>
        <table class="widefat striped" style="font-size:12px"><thead><tr>
            <th><?php echo esc_html__('Item', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
            <th><?php echo esc_html__('UPC', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
            <th><?php echo esc_html__('Source', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
            <th style="text-align:right"><?php echo esc_html__('Qty', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
            <th style="text-align:right"><?php echo esc_html__('Cost now', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
            <th style="text-align:right"><?php echo esc_html__('Sold for', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
        </tr></thead><tbody>
            <?php foreach ($rows as $row) : ?>
                <tr>
                    <td><?php echo esc_html($row['name']); ?></td>
                    <td><code><?php echo esc_html($row['upc']); ?></code></td>
                    <td><?php echo esc_html($row['source']); ?></td>
                    <td style="text-align:right"><?php echo (int) $row['qty']; ?></td>
                    <td style="text-align:right"><?php echo esc_html($row['cost']); ?></td>
                    <td style="text-align:right"><?php echo wp_kses_post($row['total']); ?></td>
                </tr>
            <?php endforeach; ?>
        </tbody></table>
        <?php
    }

    /**
     * The note that source and cost are today's, not the order's.
     *
     * @return void
     */
    public static function todayNote(): void {

        ?>
        <p class="description" style="margin-top:8px"><?php echo esc_html__('Source and cost are what sync knows TODAY, not what was true when the order was placed. A distributor may have repriced, or the cheapest source may have changed since. Check before raising a purchase order.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }

    /**
     * The note explaining "Not known" in the cost column.
     *
     * @return void
     */
    public static function dashNote(): void {

        ?>
        <p class="description"><?php echo esc_html__('"Not known" means this product no longer carries a cost from sync, usually because nothing currently stocks it.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }
}
