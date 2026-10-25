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
 * The plan screen's left half: the product, what is included, some of the distributors and the guarantee.
 */
final class PlanProductView {

    /** How many distributors' logos the half shows. */
    private const LOGOS_SHOWN = 3;

    /**
     * Prints the half.
     *
     * @param array<string,mixed> $screen The plan screen's facts.
     * @param array<string,mixed> $menu The plans, from PlanMenu.
     *
     * @return void
     */
    public static function render(array $screen, array $menu): void {

        $best = $menu['best_slug'] === null ? null : $menu['best'];
        ?>
        <div class="checkout__product">
            <span class="checkout__eyebrow"><?php esc_html_e("You're getting", 'fflmonkey-data-feed-for-woocommerce'); ?></span>
            <h1 class="checkout__title"><?php echo esc_html(PlanWording::productTitle((string) $screen['product_label'])); ?></h1>
            <p class="checkout__lead"><?php esc_html_e('Keep your distributor catalog, inventory and pricing synchronised automatically.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>

            <ul class="checkout__included">
                <?php foreach (PlanWording::included() as $line) : ?>
                    <li>
                        <strong><?php echo esc_html($line['title']); ?></strong>
                        <span><?php echo esc_html($line['detail']); ?></span>
                    </li>
                <?php endforeach; ?>
            </ul>

            <?php self::distributors((array) $screen['distributors']); ?>

            <?php PlanGuaranteeView::seal((int) $screen['guarantee_days'], $best === null ? null : (string) $best['interval'], $best !== null && (int) $best['trial_days'] > 0); ?>
        </div>
        <?php
    }

    /**
     * The first few distributors' logos, and a word that there are more.
     *
     * @param array<int,mixed> $distributors The distributors FFL Monkey sent, each with a name and a logo.
     *
     * @return void
     */
    private static function distributors(array $distributors): void {

        if ($distributors === []) {
            return;
        }
        ?>
            <div class="checkout__distributors">
                <?php foreach (array_slice($distributors, 0, self::LOGOS_SHOWN) as $distributor) : ?>
                    <img src="<?php echo esc_url((string) $distributor['logo']); ?>" alt="<?php echo esc_attr((string) $distributor['name']); ?>"
                         width="500" height="300" loading="lazy" decoding="async">
                <?php endforeach; ?>
                <?php if (count($distributors) > self::LOGOS_SHOWN) : ?>
                    <span><?php esc_html_e('And more', 'fflmonkey-data-feed-for-woocommerce'); ?></span>
                <?php endif; ?>
            </div>
        <?php
    }
}
