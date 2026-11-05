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
use Fflmonkey\Feed\Admin\ProductBoxes\SourcesPanel;
use Fflmonkey\Feed\Admin\ProductBoxes\PriceSentence;

/**
 * The product box's Distributors tab: who carries the product, and what set its price.
 */
final class ProductSourcesViews {

    /**
     * The tab's content, swapped whole when the backend answers.
     *
     * @param array<string,mixed> $state The state SourcesPanel built.
     *
     * @return void
     */
    public static function panel(array $state): void {

        $isPending = $state['status'] === SourcesPanel::STATUS_PENDING;

        ?>
        <div class="fflmonkey-product-sources" data-fflmonkey-product-sources data-post-id="<?php echo (int) $state['post_id']; ?>"<?php echo $isPending ? ' data-pending' : ''; ?> aria-live="polite">
            <?php self::table($state['rows']); ?>
            <?php self::priceLine($state['price'], (string) $state['link']); ?>
            <?php self::status($state); ?>
        </div>
        <?php
    }

    /**
     * The distributors' table, or the line that says there is none.
     *
     * @param list<array<string,mixed>> $rows The rows.
     *
     * @return void
     */
    private static function table(array $rows): void {

        if ($rows === []) {
            ?>
            <p><?php echo esc_html__('None of your distributors carries this product today.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
            <?php

            return;
        }

        ?>
        <table class="widefat striped fflmonkey-product-sources__table">
            <thead><tr>
                <th scope="col"><?php echo esc_html__('Distributor', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
                <th scope="col"><?php echo esc_html__('Their SKU', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
                <th scope="col" class="num"><?php echo esc_html__('Cost', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
                <th scope="col" class="num"><?php echo esc_html__('MAP', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
                <th scope="col" class="num"><?php echo esc_html__('MSRP', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
                <th scope="col" class="num"><?php echo esc_html__('Stock', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
                <th scope="col"><?php echo esc_html__('Updated', 'fflmonkey-data-feed-for-woocommerce'); ?></th>
            </tr></thead>
            <tbody>
                <?php foreach ($rows as $row) : ?>
                    <?php self::row($row); ?>
                <?php endforeach; ?>
            </tbody>
        </table>
        <?php
    }

    /**
     * One distributor's row, or the merchant's own stock.
     *
     * @param array<string,mixed> $row The row.
     *
     * @return void
     */
    private static function row(array $row): void {

        ?>
        <tr<?php echo $row['is_source'] ? ' class="is-source"' : ''; ?>>
            <td><?php self::name($row); ?></td>
            <td><?php self::cell((string) $row['sku'], $row['is_saved']); ?></td>
            <td class="num"><?php self::cell((string) $row['cost'], $row['is_saved']); ?></td>
            <td class="num"><?php self::cell((string) $row['map']); ?></td>
            <td class="num"><?php self::cell((string) $row['msrp']); ?></td>
            <td class="num"><?php self::cell((string) $row['stock']); ?></td>
            <td><?php self::cell(self::date((string) $row['seen']), $row['is_saved']); ?></td>
        </tr>
        <?php
    }

    /**
     * The first cell: who it is, bold when the price comes from it, and what that means.
     *
     * @param array<string,mixed> $row The row.
     *
     * @return void
     */
    private static function name(array $row): void {

        $name    = $row['is_own_stock'] ? __('Your own stock', 'fflmonkey-data-feed-for-woocommerce') : (string) $row['name'];
        $sellsAt = (string) $row['sells_at'] === ''
            ? ''
            /* translators: %s: an amount in dollars. */
            : sprintf(__('Sells at %s', 'fflmonkey-data-feed-for-woocommerce'), (string) $row['sells_at']);

        ?>
        <span class="fflmonkey-product-sources__name">
            <?php if ((string) $row['logo_url'] !== '') : ?><img class="fflmonkey-product-sources__logo" src="<?php echo esc_url((string) $row['logo_url']); ?>" alt="" loading="lazy"><?php endif; ?>
            <?php if ($row['is_source']) : ?><b><?php echo esc_html($name); ?></b><?php else : ?><span><?php echo esc_html($name); ?></span><?php endif; ?>
        </span>
        <?php if ($sellsAt !== '') : ?><p class="description"><?php echo esc_html($sellsAt); ?></p><?php endif; ?>
        <?php
    }

    /**
     * A value; without one, "Not known" for a figure the store did not save, else "None".
     *
     * @param string $value The value.
     * @param bool $isUnknownWhenEmpty Whether an empty value is one the store did not save rather than one that is absent.
     *
     * @return void
     */
    private static function cell(string $value, bool $isUnknownWhenEmpty = false): void {

        if ($value !== '') {
            echo esc_html($value);

            return;
        }

        echo esc_html($isUnknownWhenEmpty ? __('Not known', 'fflmonkey-data-feed-for-woocommerce') : __('None', 'fflmonkey-data-feed-for-woocommerce'));
    }

    /**
     * When a distributor last sent its figures, as a date.
     *
     * @param string $iso The moment, ISO 8601.
     *
     * @return string The date, or an empty string when there is none.
     */
    private static function date(string $iso): string {

        $time = $iso === '' ? false : strtotime($iso);

        return $time === false ? '' : (string) wp_date('n/j/Y', $time);
    }

    /**
     * The line under the table: the price and what set it, or why the product is not selling, and the way to its page.
     *
     * @param array<string,string> $price The price SourcesRows built.
     * @param string $link The product's page in Data Feed.
     *
     * @return void
     */
    private static function priceLine(array $price, string $link): void {

        $isSelling = !in_array($price['kind'], ['unpriced', 'hidden'], true);
        $reason    = PriceSentence::reason($price);

        ?>
        <p class="fflmonkey-product-box__line">
            <?php if (!$isSelling) : ?>
                <?php echo esc_html(PriceSentence::notSelling($price)); ?>
            <?php elseif ($price['amount'] !== '') : ?>
                <?php echo esc_html__('Your price:', 'fflmonkey-data-feed-for-woocommerce'); ?> <b><?php echo esc_html($price['amount']); ?></b><?php echo esc_html($reason === '' ? '.' : ', ' . $reason); ?>
            <?php endif; ?>
            <a href="<?php echo esc_url($link); ?>"><?php echo esc_html__('See it in Data Feed', 'fflmonkey-data-feed-for-woocommerce'); ?></a>
        </p>
        <?php
    }

    /**
     * The note under the line: waiting for FFL Monkey, not connected, or why it did not answer.
     *
     * @param array<string,mixed> $state The state SourcesPanel built.
     *
     * @return void
     */
    private static function status(array $state): void {

        if ($state['status'] === SourcesPanel::STATUS_LOADED) {
            return;
        }

        $isFailed = $state['status'] === SourcesPanel::STATUS_FAILED;

        ?>
        <p class="description fflmonkey-product-sources__status" data-fflmonkey-sources-status><?php echo esc_html(self::statusText($state)); ?></p>
        <?php if ($state['status'] !== SourcesPanel::STATUS_OFFLINE) : ?>
            <p><button type="button" class="button" data-fflmonkey-sources-retry<?php echo $isFailed ? '' : ' hidden'; ?>><?php echo esc_html__('Try again', 'fflmonkey-data-feed-for-woocommerce'); ?></button></p>
        <?php endif; ?>
        <?php
    }

    /**
     * The note's words.
     *
     * @param array<string,mixed> $state The state SourcesPanel built.
     *
     * @return string The words.
     */
    private static function statusText(array $state): string {

        if ($state['status'] === SourcesPanel::STATUS_PENDING) {
            return __('This is what the store saved. Asking FFL Monkey which distributors carry it…', 'fflmonkey-data-feed-for-woocommerce');
        }

        if ($state['status'] === SourcesPanel::STATUS_OFFLINE) {
            return __('This is what the store saved. Connect Data Feed to see every distributor that carries it.', 'fflmonkey-data-feed-for-woocommerce');
        }

        $message = $state['license_state'] === null
            ? __('FFL Monkey did not answer, so this is what the store saved.', 'fflmonkey-data-feed-for-woocommerce')
            : __('The distributors cannot be listed while your Data Feed licence is not active, so this is what the store saved.', 'fflmonkey-data-feed-for-woocommerce');

        return ErrorReference::appendTo($message, (string) $state['reference']);
    }
}
