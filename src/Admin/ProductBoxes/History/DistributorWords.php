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

namespace Fflmonkey\Feed\Admin\ProductBoxes\History;

/**
 * A distributor's offer in the merchant's words: its first offer, what moved since its last, or the same offer again.
 */
final class DistributorWords {

    /**
     * What a distributor sent.
     *
     * @param array<string,mixed> $what The sentence DistributorLine chose, with its facts.
     *
     * @return string The sentence.
     */
    public static function what(array $what): string {

        $distributor = (string) $what['distributor'];

        if ($what['say'] === 'distributor_again') {
            /* translators: %s: a distributor's name. */
            return sprintf(__('%s sent its offer again.', 'fflmonkey-data-feed-for-woocommerce'), $distributor);
        }

        if ($what['say'] === 'distributor_first') {
            /* translators: 1: a distributor's name, 2: what it offered, such as "cost $552.65, MSRP $759.00, no stock". */
            return sprintf(__('%1$s started carrying it: %2$s.', 'fflmonkey-data-feed-for-woocommerce'), $distributor, implode(', ', self::firstFacts($what)));
        }

        $changes = array_map(static function (array $change): string {

            /* translators: 1: a figure, such as "cost" or "stock", 2: its value before, 3: its value now. */
            return sprintf(__('%1$s went from %2$s to %3$s', 'fflmonkey-data-feed-for-woocommerce'), self::field($change['field']), self::value($change['field'], $change['from']), self::value($change['field'], $change['to']));
        }, $what['changes']);

        /* translators: 1: a distributor's name, 2: what changed, such as "stock went from 0 to 1". */
        return sprintf(__('%1$s %2$s.', 'fflmonkey-data-feed-for-woocommerce'), $distributor, LogFormat::listOf($changes));
    }

    /**
     * A first offer's facts: its money, then its stock.
     *
     * @param array<string,mixed> $what The offer.
     *
     * @return list<string> The facts.
     */
    private static function firstFacts(array $what): array {

        $facts = [];

        if ($what['cost'] !== null) {
            /* translators: %s: an amount in dollars. */
            $facts[] = sprintf(__('cost %s', 'fflmonkey-data-feed-for-woocommerce'), LogFormat::money($what['cost']));
        }

        if ($what['map'] !== null) {
            /* translators: %s: an amount in dollars. */
            $facts[] = sprintf(__('MAP %s', 'fflmonkey-data-feed-for-woocommerce'), LogFormat::money($what['map']));
        }

        if ($what['msrp'] !== null) {
            /* translators: %s: an amount in dollars. */
            $facts[] = sprintf(__('MSRP %s', 'fflmonkey-data-feed-for-woocommerce'), LogFormat::money($what['msrp']));
        }

        /* translators: %s: how many the distributor holds. */
        $facts[] = $what['stock'] > 0 ? sprintf(__('%s in stock', 'fflmonkey-data-feed-for-woocommerce'), (string) $what['stock']) : __('no stock', 'fflmonkey-data-feed-for-woocommerce');

        return $facts;
    }

    /**
     * An offer's figure, as the merchant calls it.
     *
     * @param string $field `cost`, `map`, `msrp` or `stock`.
     *
     * @return string The word.
     */
    private static function field(string $field): string {

        $names = [
            'cost'  => __('cost', 'fflmonkey-data-feed-for-woocommerce'),
            'map'   => __('MAP', 'fflmonkey-data-feed-for-woocommerce'),
            'msrp'  => __('MSRP', 'fflmonkey-data-feed-for-woocommerce'),
            'stock' => __('stock', 'fflmonkey-data-feed-for-woocommerce'),
        ];

        return $names[$field] ?? $field;
    }

    /**
     * An offer's value: money with its sign, stock as a number, nothing as "none".
     *
     * @param string $field The figure.
     * @param mixed $value Its value.
     *
     * @return string The words.
     */
    private static function value(string $field, $value): string {

        if ($value === null) {
            return __('none', 'fflmonkey-data-feed-for-woocommerce');
        }

        return $field === 'stock' ? (string) $value : LogFormat::money((string) $value);
    }
}
