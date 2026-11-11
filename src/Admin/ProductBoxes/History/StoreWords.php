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
 * A store change in the merchant's words, the same as the merchant's product page says it: what happened, and why.
 */
final class StoreWords {

    /**
     * What happened in the store.
     *
     * @param array<string,mixed> $what The sentence StoreLine chose, with its facts.
     *
     * @return string The sentence.
     */
    public static function what(array $what): string {

        switch ($what['say']) {
            case 'store_out':
                return self::out($what);
            case 'store_in':
                return self::in($what);
            case 'store_price':
                /* translators: 1: the store's price before, 2: its price now. */
                return sprintf(__('Your price went from %1$s to %2$s.', 'fflmonkey-data-feed-for-woocommerce'), LogFormat::money($what['from']), LogFormat::money($what['to']));
            case 'store_source':
                /* translators: 1: a distributor's name, or "your own stock", 2: the store's price. */
                return sprintf(__('Now from %1$s, at %2$s.', 'fflmonkey-data-feed-for-woocommerce'), self::sourceName($what['source']), LogFormat::money($what['price']));
            case 'store_stock':
                /* translators: 1: the stock before, 2: the stock now. */
                return sprintf(__('Stock in your store went from %1$s to %2$s.', 'fflmonkey-data-feed-for-woocommerce'), (string) $what['from'], (string) $what['to']);
            default:
                /* translators: %s: the store's price. */
                return sprintf(__('Your price was worked out again: %s.', 'fflmonkey-data-feed-for-woocommerce'), LogFormat::money($what['price']));
        }
    }

    /**
     * Why the store's price was worked out again: the setting's new value where it was kept, else the reason.
     *
     * @param array{reason: string, setting: array{key: string, value: mixed}|null} $why The reason StoreLine read.
     *
     * @return string The sentence, or '' when there is none to give.
     */
    public static function why(array $why): string {

        $withValue = $why['setting'] === null ? '' : SettingWords::sentence($why['setting']['key'], $why['setting']['value']);

        return $withValue !== '' ? $withValue : SettingWords::reason($why['reason']);
    }

    /**
     * The product left the store, or is not in it, and why where that was kept.
     *
     * @param array<string,mixed> $what The sentence and its facts.
     *
     * @return string The sentence.
     */
    private static function out(array $what): string {

        $why = self::whyHidden((string) $what['why_hidden']);

        if ($why === '') {
            return $what['was_in'] ? __('Taken out of your store.', 'fflmonkey-data-feed-for-woocommerce') : __('Not in your store.', 'fflmonkey-data-feed-for-woocommerce');
        }

        /* translators: %s: why the product is not in the store, such as "none of your distributors had it in stock". */
        return $what['was_in'] ? sprintf(__('Taken out of your store: %s.', 'fflmonkey-data-feed-for-woocommerce'), $why) : sprintf(__('Not in your store: %s.', 'fflmonkey-data-feed-for-woocommerce'), $why);
    }

    /**
     * The product came into the store, or back into it.
     *
     * @param array<string,mixed> $what The sentence and its facts.
     *
     * @return string The sentence.
     */
    private static function in(array $what): string {

        $price = LogFormat::money($what['price']);

        if ($what['source'] === null) {
            /* translators: %s: the store's price. */
            return $what['is_back'] ? sprintf(__('Back in your store at %s.', 'fflmonkey-data-feed-for-woocommerce'), $price) : sprintf(__('In your store at %s.', 'fflmonkey-data-feed-for-woocommerce'), $price);
        }

        $source   = self::sourceName($what['source']);
        $sentence = $what['is_back']
            /* translators: 1: the store's price, 2: a distributor's name, or "your own stock". */
            ? sprintf(__('Back in your store at %1$s, from %2$s.', 'fflmonkey-data-feed-for-woocommerce'), $price, $source)
            /* translators: 1: the store's price, 2: a distributor's name, or "your own stock". */
            : sprintf(__('In your store at %1$s, from %2$s.', 'fflmonkey-data-feed-for-woocommerce'), $price, $source);

        // A name that ends in a full stop ("Lipsey's Inc.") ends the sentence once.
        return (string) preg_replace('/\.\.$/', '.', $sentence);
    }

    /**
     * Why a product is out of the store, as the end of a sentence.
     *
     * @param string $reason The backend's reason, or ''.
     *
     * @return string The words, or '' for none or one the log does not know.
     */
    private static function whyHidden(string $reason): string {

        $reasons = [
            'no_offers'          => __('none of your distributors had it in stock', 'fflmonkey-data-feed-for-woocommerce'),
            'not_drop_shippable' => __('no distributor will drop-ship it', 'fflmonkey-data-feed-for-woocommerce'),
            'restricted'         => __('your exclusions held it back', 'fflmonkey-data-feed-for-woocommerce'),
            'no_price'           => __('a distributor sent it with no price', 'fflmonkey-data-feed-for-woocommerce'),
            'not_published'      => __('it was retired from the catalog', 'fflmonkey-data-feed-for-woocommerce'),
            'no_image'           => __('it had no picture yet', 'fflmonkey-data-feed-for-woocommerce'),
        ];

        return $reasons[$reason] ?? '';
    }

    /**
     * Who a store's price came from.
     *
     * @param array{kind: string, name: string} $source The source.
     *
     * @return string The distributor's name, or "your own stock".
     */
    private static function sourceName(array $source): string {

        return $source['kind'] === 'in_house' ? __('your own stock', 'fflmonkey-data-feed-for-woocommerce') : $source['name'];
    }
}
