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
 * The compliance notice at the top of an order, and the line under each restricted item. The notice's words are the backend's.
 */
final class OrderComplianceViews {

    /**
     * The notice: the lead and the note, a line per restricted product, and the law folded under "Show the law".
     *
     * @param array{lead: string, note: string, products: list<array{name: string, line: string, law: string}>} $notice The notice.
     *
     * @return void
     */
    public static function notice(array $notice): void {

        ?>
        <div class="notice notice-warning fflmonkey-feed-compliance">
            <p><strong><?php echo esc_html($notice['lead']); ?></strong> <?php echo esc_html($notice['note']); ?></p>
            <ul class="fflmonkey-feed-compliance__lines">
                <?php foreach ($notice['products'] as $product) : ?>
                    <li><?php self::named($product['name'], $product['line']); ?></li>
                <?php endforeach; ?>
            </ul>
            <?php self::law($notice['products']); ?>
        </div>
        <?php
    }

    /**
     * The line under a restricted item in the order's items table.
     *
     * @param string $state The two-letter state, "CA".
     *
     * @return void
     */
    public static function itemLine(string $state): void {

        ?>
        <div class="fflmonkey-feed-compliance-item"><?php echo esc_html(sprintf(
            /* translators: %s: the two-letter state the order ships to, such as "CA". */
            __('Restricted in %s: see the notice above', 'fflmonkey-data-feed-for-woocommerce'),
            $state
        )); ?></div>
        <?php
    }

    /**
     * "Show the law": each restricted product's name and its law.
     *
     * @param list<array{name: string, law: string}> $products The restricted products.
     *
     * @return void
     */
    private static function law(array $products): void {

        ?>
        <details class="fflmonkey-feed-compliance__law">
            <summary><?php echo esc_html__('Show the law', 'fflmonkey-data-feed-for-woocommerce'); ?></summary>
            <ul>
                <?php foreach ($products as $product) : ?>
                    <?php if ($product['law'] !== '') : ?>
                        <li><?php self::named($product['name'], $product['law']); ?></li>
                    <?php endif; ?>
                <?php endforeach; ?>
            </ul>
        </details>
        <?php
    }

    /**
     * A product's name, a colon, and what is said about it.
     *
     * @param string $name The store's own name for the product.
     * @param string $words The backend's words.
     *
     * @return void
     */
    private static function named(string $name, string $words): void {

        echo esc_html(sprintf(
            /* translators: 1: the product's name, 2: what FFL Monkey's rules say about it, such as "prohibited, not on California's handgun roster." */
            __('%1$s: %2$s', 'fflmonkey-data-feed-for-woocommerce'),
            $name,
            $words
        ));
    }
}
