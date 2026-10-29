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

use Fflmonkey\Feed\Admin\ConnectPage;
use Fflmonkey\Feed\Admin\ConnectSetup;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The frame every connect screen is drawn in, and what the screens share.
 */
final class ConnectView {

    /**
     * Opens the frame (`layout.blade.php` above its content): the stage, then the brand row.
     *
     * @param array<string,mixed> $options `brand_right` (the brand row's right-hand words), `brand_note` (a padlocked line under them), `product` (the product's tile and name before the words), `wide`, `wrap` (a further class on the wrap), `wall` (the product wall's rows) and `fit` (the frame only as tall as its content, for a screen with more of the page under it).
     *
     * @return void
     */
    public static function open(array $options): void {

        echo empty($options['fit']) ? '<div class="ffl-connect">' : '<div class="ffl-connect ffl-connect--fit">';

        if (!empty($options['wall'])) {
            self::wall((array) $options['wall']);
        }
        ?>
        <div class="ffl-content">
            <div class="<?php echo esc_attr(self::wrapClass($options)); ?>">
                <div class="brand">
                    <img class="brand-lockup" src="<?php echo esc_url(plugins_url('assets/brand/fflmonkey-lockup-on-light.svg', PLUGIN_FILE)); ?>" alt="" width="177" height="36">
                    <?php self::brandRight($options); ?>
                </div>
        <?php
    }

    /**
     * The brand row's right-hand words, with the product before them and the padlocked note under them when there are.
     *
     * @param array<string,mixed> $options The frame's options.
     *
     * @return void
     */
    private static function brandRight(array $options): void {

        $words     = isset($options['brand_right']) ? (string) $options['brand_right'] : __('Store setup', 'fflmonkey-data-feed-for-woocommerce');
        $isProduct = !empty($options['product']);

        if (empty($options['brand_note'])) {
            ?><span><?php self::product($isProduct); ?><?php echo esc_html($words); ?></span><?php

            return;
        }
        ?>
                    <span class="brand-right">
                        <span><?php self::product($isProduct); ?><?php echo esc_html($words); ?></span>
                        <span class="brand-note"><?php SetupIcons::render('lock', 'brand-note__icon'); ?><?php echo esc_html((string) $options['brand_note']); ?></span>
                    </span>
        <?php
    }

    /**
     * The product's tile and name beside the brand (`portal/partials/brand-product.blade.php`).
     *
     * @param bool $isShown Whether the screen names the product.
     *
     * @return void
     */
    private static function product(bool $isShown): void {

        if (!$isShown) {
            return;
        }

        ?><span class="brand-product"><img src="<?php echo esc_url(plugins_url('assets/brand/fflmonkey-badge-tile-48.png', PLUGIN_FILE)); ?>" alt=""><?php esc_html_e('Data Feed', 'fflmonkey-data-feed-for-woocommerce'); ?></span><?php
    }

    /**
     * The wrap's classes.
     *
     * @param array<string,mixed> $options The frame's options.
     *
     * @return string `wrap`, `wrap wrap--wide`, and the further class when one is given.
     */
    private static function wrapClass(array $options): string {

        $classes = !empty($options['wide']) ? 'wrap wrap--wide' : 'wrap';

        return empty($options['wrap']) ? $classes : $classes . ' ' . (string) $options['wrap'];
    }

    /**
     * Closes the frame (`layout.blade.php` below its content).
     *
     * @return void
     */
    public static function close(): void {

        echo '</div></div></div>';
    }

    /**
     * The Data Feed page's address.
     *
     * @param array<string,string> $args Query arguments to add.
     *
     * @return string The address.
     */
    public static function page(array $args = []): string {

        return add_query_arg(array_merge(['page' => ConnectPage::SLUG], $args), admin_url('admin.php'));
    }

    /**
     * Where every setup form posts.
     *
     * @return string The admin-post address.
     */
    public static function postUrl(): string {

        return admin_url('admin-post.php');
    }

    /**
     * A link that runs a setup step (Try again, Skip for now, Continue to a plan), with this user's nonce.
     *
     * @param string $do The step to run.
     * @param array<string,string> $args Query arguments the step reads.
     *
     * @return string The link.
     */
    public static function action(string $do, array $args = []): string {

        return add_query_arg(
            array_merge($args, [
                'action'   => ConnectSetup::ACTION,
                'do'       => $do,
                '_wpnonce' => wp_create_nonce(ConnectSetup::ACTION),
            ]),
            admin_url('admin-post.php')
        );
    }

    /**
     * Prints the hidden fields every setup form carries: the handler, the step and the nonce.
     *
     * @param string $do The step the form runs.
     * @param array<string,string> $hidden Further hidden fields, by name.
     *
     * @return void
     */
    public static function fields(string $do, array $hidden = []): void {

        printf('<input type="hidden" name="action" value="%s">', esc_attr(ConnectSetup::ACTION));
        printf('<input type="hidden" name="do" value="%s">', esc_attr($do));

        foreach ($hidden as $name => $value) {
            printf('<input type="hidden" name="%s" value="%s">', esc_attr($name), esc_attr($value));
        }

        wp_nonce_field(ConnectSetup::ACTION, '_wpnonce', false);
    }

    /**
     * A price in dollars, in integer arithmetic.
     *
     * @param int $cents The price, in cents.
     *
     * @return string The price, such as `$179.99`.
     */
    public static function money(int $cents): string {

        return '$' . number_format(intdiv($cents, 100)) . '.' . str_pad((string) ($cents % 100), 2, '0', STR_PAD_LEFT);
    }

    /**
     * The product wall's rows, from its tiles (the `@php` block of `partials/product-wall.blade.php`).
     *
     * @param list<array<string,mixed>> $tiles The product tiles FFL Monkey sent.
     *
     * @return list<array{tiles:list<array<string,mixed>>, dur:int, dir:string}> Eight rows, or none when there are fewer than four tiles.
     */
    public static function wallRows(array $tiles): array {

        $count = count($tiles);

        if ($count < 4) {
            return [];
        }

        // One copy of a row must be wider than the frame, or the -50% wrap
        // exposes bare ground: 26 cards of 142px cover an ultrawide.
        $perRow = max(26, (int) ceil($count / 2));
        $speeds = [104, 137, 89, 151, 118, 167, 127, 96];
        $rows   = [];

        for ($r = 0; $r < 8; $r++) {
            $rows[] = [
                'tiles' => array_slice(array_merge(array_slice($tiles, ($r * 5) % $count), $tiles), 0, $perRow),
                'dur'   => $speeds[$r % count($speeds)],
                'dir'   => $r % 2 === 0 ? 'normal' : 'reverse',
            ];
        }

        return $rows;
    }

    /**
     * Prints the product wall behind the door (`partials/product-wall.blade.php`).
     *
     * @param list<array{tiles:list<array<string,mixed>>, dur:int, dir:string}> $rows The wall's rows.
     *
     * @return void
     */
    private static function wall(array $rows): void {

        ?>
        <div class="ffl-stage" aria-hidden="true">
            <div class="ffl-stage__wall">
                <?php foreach ($rows as $row) : ?>
                    <div class="ffl-wall__row">
                        <div class="ffl-wall__track" style="--dur: <?php echo (int) $row['dur']; ?>s; --dir: <?php echo esc_attr((string) $row['dir']); ?>">
                            <?php foreach (array_merge($row['tiles'], $row['tiles']) as $tile) : ?>
                                <figure class="ffl-tile">
                                    <img src="<?php echo esc_url((string) $tile['src']); ?>" alt=""
                                         width="320" height="320"
                                         loading="eager" fetchpriority="low" decoding="async">
                                    <?php if ((string) $tile['title'] !== '') : ?>
                                        <figcaption>
                                            <span class="ffl-tile__name"><?php echo esc_html((string) $tile['title']); ?></span>
                                            <?php if ($tile['price'] !== null) : ?>
                                                <span class="ffl-tile__price">
                                                    <?php if (!empty($tile['was'])) : ?>
                                                        <s>$<?php echo esc_html(number_format((float) $tile['was'], 2)); ?></s>
                                                    <?php endif; ?>
                                                    $<?php echo esc_html(number_format((float) $tile['price'], 2)); ?>
                                                </span>
                                            <?php endif; ?>
                                        </figcaption>
                                    <?php endif; ?>
                                </figure>
                            <?php endforeach; ?>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
            <div class="ffl-stage__grain"></div>
        </div>
        <?php
    }
}
