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
 * Why a store's price was worked out again, in the merchant's words: the setting and its new value where the backend kept it, else the reason alone.
 */
final class SettingWords {

    /**
     * What the merchant set a price setting to.
     *
     * @param string $key The setting.
     * @param mixed $value Its new value.
     *
     * @return string The sentence, or '' for a setting the log does not word.
     */
    public static function sentence(string $key, $value): string {

        switch ($key) {
            case 'keep_out_of_stock':
                return $value === true ? __('You chose to keep products nobody has in stock.', 'fflmonkey-data-feed-for-woocommerce') : __('You chose to take products nobody has in stock out of your store.', 'fflmonkey-data-feed-for-woocommerce');
            case 'drop_ship_only':
                return $value === true ? __('You chose to sell only what a distributor will drop-ship.', 'fflmonkey-data-feed-for-woocommerce') : __('You chose to sell products whether or not a distributor will drop-ship them.', 'fflmonkey-data-feed-for-woocommerce');
            case 'enforce_map_floor':
                return $value === false ? __('You turned your MAP floor off.', 'fflmonkey-data-feed-for-woocommerce') : __('You turned your MAP floor on.', 'fflmonkey-data-feed-for-woocommerce');
            case 'default_margin':
                /* translators: %s: a percentage, without the % sign. */
                return is_string($value) && $value !== '' ? sprintf(__('You changed your markup to %s%%.', 'fflmonkey-data-feed-for-woocommerce'), $value) : __('You removed your markup.', 'fflmonkey-data-feed-for-woocommerce');
            case 'price_rounding':
                /* translators: %s: the rounding, such as "prices end in .99". */
                return sprintf(__('You changed your price rounding: %s.', 'fflmonkey-data-feed-for-woocommerce'), self::rounding(RoundingRule::describe($value)));
            default:
                return '';
        }
    }

    /**
     * The reason alone.
     *
     * @param string $reason The reason the backend names.
     *
     * @return string The sentence, or '' when there is none to give.
     */
    public static function reason(string $reason): string {

        $reasons = [
            'default_margin'      => __('You changed your markup.', 'fflmonkey-data-feed-for-woocommerce'),
            'price_rounding'      => __('You changed your price rounding.', 'fflmonkey-data-feed-for-woocommerce'),
            'map_floor'           => __('You changed your MAP floor setting.', 'fflmonkey-data-feed-for-woocommerce'),
            'keep_out_of_stock'   => __('You changed whether products nobody has in stock stay in your store.', 'fflmonkey-data-feed-for-woocommerce'),
            'drop_ship_only'      => __('You changed whether you sell only what a distributor will drop-ship.', 'fflmonkey-data-feed-for-woocommerce'),
            'settings'            => __('You changed your settings.', 'fflmonkey-data-feed-for-woocommerce'),
            'pricing_rules'       => __('You changed your pricing rules.', 'fflmonkey-data-feed-for-woocommerce'),
            'exclusions'          => __('You changed your exclusions.', 'fflmonkey-data-feed-for-woocommerce'),
            'distributors'        => __('You changed your distributors.', 'fflmonkey-data-feed-for-woocommerce'),
            'licence_activated'   => __('Your licence was activated.', 'fflmonkey-data-feed-for-woocommerce'),
            'in_house_inventory'  => __('Your in-house inventory changed.', 'fflmonkey-data-feed-for-woocommerce'),
            'distributor_feed'    => __('A distributor\'s cost or stock changed.', 'fflmonkey-data-feed-for-woocommerce'),
            'distributor_listed'  => __('A distributor started carrying it.', 'fflmonkey-data-feed-for-woocommerce'),
            'distributor_dropped' => __('A distributor stopped carrying it.', 'fflmonkey-data-feed-for-woocommerce'),
            'picture_arrived'     => __('Its picture arrived.', 'fflmonkey-data-feed-for-woocommerce'),
            'picture_lost'        => __('It lost its picture.', 'fflmonkey-data-feed-for-woocommerce'),
            'updates_resumed'     => __('Your updates were resumed.', 'fflmonkey-data-feed-for-woocommerce'),
        ];

        return $reasons[$reason] ?? '';
    }

    /**
     * The rounding rule in words, lower case, for a sentence.
     *
     * @param array{kind: string, figure: string} $rule The rule RoundingRule described.
     *
     * @return string The words.
     */
    private static function rounding(array $rule): string {

        switch ($rule['kind']) {
            case 'ending':
                /* translators: %s: two digits of cents, such as "99". */
                return sprintf(__('prices end in .%s', 'fflmonkey-data-feed-for-woocommerce'), $rule['figure']);
            case 'dollar':
                return __('rounded to the dollar', 'fflmonkey-data-feed-for-woocommerce');
            case 'step':
                /* translators: %s: an amount in dollars, such as "$5". */
                return sprintf(__('rounded to the nearest %s', 'fflmonkey-data-feed-for-woocommerce'), '$' . $rule['figure']);
            default:
                return __('no rounding', 'fflmonkey-data-feed-for-woocommerce');
        }
    }
}
