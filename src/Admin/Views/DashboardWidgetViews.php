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

use Fflmonkey\Feed\Admin\Dashboard\Sparkline;

/**
 * The Dashboard widget's markup: the setup line, the status, the attention list, the numbers, the sparkline, the sales and the foot.
 */
final class DashboardWidgetViews {

    /**
     * The whole widget while the store is still being set up: one line and one button.
     *
     * @param string $line What to do next.
     * @param string $button The button's label.
     * @param string $url Where the button goes.
     *
     * @return void
     */
    public static function setup(string $line, string $button, string $url): void {

        ?>
        <div class="ffl-w"><p class="ffl-w__status"><span class="ffl-w__dot is-wait"></span><?php echo esc_html($line); ?></p><p class="ffl-w__foot"><a class="button button-primary" href="<?php echo esc_url($url); ?>"><?php echo esc_html($button); ?> &rarr;</a></p></div>
        <?php
    }

    /**
     * Opens the widget.
     *
     * @return void
     */
    public static function open(): void {

        ?>
        <div class="ffl-w">
        <?php
    }

    /**
     * Closes the widget.
     *
     * @return void
     */
    public static function close(): void {

        ?>
        </div>
        <?php
    }

    /**
     * The green dot and "Syncing normally".
     *
     * @return void
     */
    public static function syncingNormally(): void {

        ?>
        <p class="ffl-w__status"><span class="ffl-w__dot is-ok"></span><?php echo esc_html__('Syncing normally', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <?php
    }

    /**
     * The things that need the owner: the first two named, the rest counted.
     *
     * @param list<array<string, mixed>> $actions The items.
     * @param string $home The plugin's page.
     *
     * @return void
     */
    public static function attention(array $actions, string $home): void {

        $count = count($actions);

        ?>
        <div class="ffl-w__alert">
            <b><?php
                echo esc_html(sprintf(
                    /* translators: %d: number of things that need the owner's attention. */
                    _n('%d thing needs your attention', '%d things need your attention', $count, 'fflmonkey-data-feed-for-woocommerce'),
                    $count
                ));
        ?></b><ul>
                <?php foreach (array_slice($actions, 0, 2) as $action) : ?>
                    <li><?php echo esc_html((string) ($action['title'] ?? '')); ?></li>
                <?php endforeach; ?>
            </ul>
            <?php if ($count > 2) : ?>
                <a href="<?php echo esc_url($home); ?>"><?php
                echo esc_html(sprintf(
                    /* translators: %d: how many more items are listed in the plugin. */
                    __('%d more in FFLMonkey →', 'fflmonkey-data-feed-for-woocommerce'),
                    $count - 2
                ));
                ?></a>
            <?php endif; ?>
        </div>
        <?php
    }

    /**
     * The numbers: three in a row, or four in two rows.
     *
     * @param list<array{value: string, label: string}> $numbers Each number, formatted, with its label.
     *
     * @return void
     */
    public static function numbers(array $numbers): void {

        ?>
        <div class="ffl-w__nums<?php echo count($numbers) === 4 ? ' is-four' : ''; ?>">
            <?php foreach ($numbers as $number) : ?>
                <div><b><?php echo esc_html($number['value']); ?></b><span><?php echo esc_html($number['label']); ?></span></div>
            <?php endforeach; ?>
        </div>
        <?php
    }

    /**
     * The caption and the sparkline of updates applied per day.
     *
     * @param array{line: string, area: string} $paths The sparkline's paths.
     *
     * @return void
     */
    public static function sparkline(array $paths): void {

        ?>
        <p class="ffl-w__cap"><?php echo esc_html__('Updates applied, last 14 days', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        <svg class="ffl-w__spark" viewBox="0 0 <?php echo (int) Sparkline::WIDTH; ?> <?php echo (int) Sparkline::HEIGHT; ?>" preserveAspectRatio="none" aria-hidden="true"><path d="<?php echo esc_attr($paths['area']); ?>" fill="#2a78d6" fill-opacity=".1"/><path d="<?php echo esc_attr($paths['line']); ?>" fill="none" stroke="#2a78d6" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
        <?php
    }

    /**
     * The week's sales of feed products.
     *
     * @param string $totalHtml The total, as `wc_price()` prints it.
     * @param int $orders How many orders.
     *
     * @return void
     */
    public static function sales(string $totalHtml, int $orders): void {

        ?>
        <p class="ffl-w__sales"><span><?php echo esc_html__('Sales of feed products, 7 days', 'fflmonkey-data-feed-for-woocommerce'); ?></span><span><b><?php echo wp_kses_post($totalHtml); ?></b> <?php
            echo esc_html(sprintf(
                /* translators: %s: number of orders. */
                _n('in %s order', 'in %s orders', $orders, 'fflmonkey-data-feed-for-woocommerce'),
                number_format_i18n($orders)
            ));
        ?></span></p>
        <?php
    }

    /**
     * Information that needs no fixing: one grey line each, with its link.
     *
     * @param list<array{text: string, label: string, url: string}> $notes Each line's text, its link's label and address.
     *
     * @return void
     */
    public static function notes(array $notes): void {

        foreach ($notes as $note) {
            ?>
            <p class="ffl-w__note"><?php echo esc_html($note['text']); ?>. <a href="<?php echo esc_url($note['url']); ?>"><?php echo esc_html($note['label']); ?></a></p>
            <?php
        }
    }

    /**
     * The buttons at the foot: into the plugin, and to the products list.
     *
     * @param string $home The plugin's page.
     * @param string $label The primary button's label.
     * @param string $productsUrl The products list.
     *
     * @return void
     */
    public static function foot(string $home, string $label, string $productsUrl): void {

        ?>
        <p class="ffl-w__foot"><a class="button button-primary" href="<?php echo esc_url($home); ?>"><?php echo esc_html($label); ?></a> <a href="<?php echo esc_url($productsUrl); ?>"><?php echo esc_html__('Browse products', 'fflmonkey-data-feed-for-woocommerce'); ?></a></p>
        <?php
    }
}
