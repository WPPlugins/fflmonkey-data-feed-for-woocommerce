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

namespace Fflmonkey\Feed\Admin\ProductBoxes;

/**
 * A synced product's identity rows, from the `_fflmonkey_*` meta the writer maintains, as stored.
 */
final class SyncIdentity {

    public const KIND_TEXT = 'text';
    public const KIND_CODE = 'code';
    public const KIND_FLAG = 'flag';

    /**
     * Label, meta key and how the value is shown, in the order the box lists them.
     *
     * @return list<array{0: string, 1: string, 2: string}> One row per meta key.
     */
    private static function rows(): array {

        return [
            [__('Canonical id', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_canonical_id', self::KIND_CODE],
            [__('Source', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_source', self::KIND_TEXT],
            [__('UPC', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_upc', self::KIND_CODE],
            [__('Manufacturer', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_manufacturer', self::KIND_TEXT],
            [__('Product class', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_product_class', self::KIND_TEXT],
            [__('Cost', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_cost_price', self::KIND_TEXT],
            [__('MAP', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_map_price', self::KIND_TEXT],
            [__('MSRP', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_msrp_price', self::KIND_TEXT],
            [__('Requires FFL', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_requires_ffl', self::KIND_FLAG],
            [__('Requires SOT', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_requires_sot', self::KIND_FLAG],
            [__('Ammunition', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_is_ammunition', self::KIND_FLAG],
            [__('Last applied event', 'fflmonkey-data-feed-for-woocommerce'), '_fflmonkey_last_event_id', self::KIND_CODE],
        ];
    }

    /**
     * Reads the rows for a product.
     *
     * @param int $postId The product's post id.
     *
     * @return list<array{label: string, kind: string, value: string}> The rows; an empty value means the meta is absent.
     */
    public static function rowsFor(int $postId): array {

        $rows = [];

        foreach (self::rows() as [$label, $metaKey, $kind]) {
            $rows[] = [
                'label' => $label,
                'kind'  => $kind,
                'value' => (string) get_post_meta($postId, $metaKey, true),
            ];
        }

        return $rows;
    }
}
