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
 * One of FFL Monkey's changes to the product in the merchant's words: the fields it changed, or the ones it rewrote and the values it set.
 */
final class CatalogWords {

    /**
     * What FFL Monkey changed.
     *
     * @param array<string,mixed> $what The sentence CatalogLine chose, with its facts.
     *
     * @return string The sentence.
     */
    public static function what(array $what): string {

        if ($what['say'] === 'catalog_edit') {
            /* translators: %s: the fields FFL Monkey changed, such as "title, description, and MPN". */
            return sprintf(__('FFL Monkey changed its %s.', 'fflmonkey-data-feed-for-woocommerce'), self::fieldList($what['fields']));
        }

        $parts = [];

        if ($what['rewritten'] !== []) {
            /* translators: %s: the fields FFL Monkey rewrote, such as "title and description". */
            $parts[] = sprintf(__('rewrote its %s', 'fflmonkey-data-feed-for-woocommerce'), self::fieldList($what['rewritten']));
        }

        foreach ($what['values'] as $change) {
            $parts[] = self::valueChange($change['field'], $change['value']);
        }

        /* translators: %s: what FFL Monkey did, such as "rewrote its title and set the MPN to 47253". */
        return sprintf(__('FFL Monkey %s.', 'fflmonkey-data-feed-for-woocommerce'), LogFormat::listOf($parts));
    }

    /**
     * The value FFL Monkey set a field to.
     *
     * @param string $field The field.
     * @param string $value Its new value.
     *
     * @return string The phrase.
     */
    private static function valueChange(string $field, string $value): string {

        switch ($field) {
            case 'category':
                /* translators: %s: a category's name. */
                return sprintf(__('moved it to %s', 'fflmonkey-data-feed-for-woocommerce'), $value);
            case 'manufacturer':
                /* translators: %s: a manufacturer's name. */
                return sprintf(__('set its manufacturer to %s', 'fflmonkey-data-feed-for-woocommerce'), $value);
            case 'product_class':
                /* translators: %s: a product class's name. */
                return sprintf(__('set its product class to %s', 'fflmonkey-data-feed-for-woocommerce'), $value);
            case 'model_number':
                /* translators: %s: the manufacturer's part number. */
                return sprintf(__('set the MPN to %s', 'fflmonkey-data-feed-for-woocommerce'), $value);
            default:
                /* translators: %s: the product's condition, such as "new". */
                return sprintf(__('set its condition to %s', 'fflmonkey-data-feed-for-woocommerce'), $value);
        }
    }

    /**
     * Fields as one phrase, as the merchant calls them.
     *
     * @param list<string> $fields The backend's field names, in order.
     *
     * @return string The phrase.
     */
    private static function fieldList(array $fields): string {

        $names = [];

        foreach ($fields as $field) {
            $names[] = self::fieldName($field);
        }

        return LogFormat::listOf($names);
    }

    /**
     * A product's field, as the merchant calls it.
     *
     * @param string $field The backend's field name.
     *
     * @return string The word.
     */
    private static function fieldName(string $field): string {

        $names = [
            'title'         => __('title', 'fflmonkey-data-feed-for-woocommerce'),
            'description'   => __('description', 'fflmonkey-data-feed-for-woocommerce'),
            'category'      => __('category', 'fflmonkey-data-feed-for-woocommerce'),
            'manufacturer'  => __('manufacturer', 'fflmonkey-data-feed-for-woocommerce'),
            'product_class' => __('product class', 'fflmonkey-data-feed-for-woocommerce'),
            'model_number'  => __('MPN', 'fflmonkey-data-feed-for-woocommerce'),
            'condition'     => __('condition', 'fflmonkey-data-feed-for-woocommerce'),
        ];

        return $names[$field] ?? str_replace('_', ' ', $field);
    }
}
