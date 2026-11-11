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
 * One store change as the log says it: in or out of the store first, then the price, the source, the stock; and why it happened. Pure.
 */
final class StoreLine {

    /**
     * Which sentence a store change is.
     *
     * @param array<string,mixed> $entry The store entry.
     *
     * @return array<string,mixed> `say` names the sentence; the rest are its facts.
     */
    public static function what(array $entry): array {

        $now    = self::state($entry);
        $before = is_array($entry['previous'] ?? null) ? self::state($entry['previous']) : null;

        if (!$now['in_store']) {
            return ['say' => 'store_out', 'was_in' => $before !== null && $before['in_store'], 'why_hidden' => self::whyHidden($entry)];
        }

        if ($before === null || !$before['in_store']) {
            return ['say' => 'store_in', 'is_back' => $before !== null, 'price' => $now['price'], 'source' => $now['source']];
        }

        if ($now['price'] !== $before['price']) {
            return ['say' => 'store_price', 'from' => $before['price'], 'to' => $now['price']];
        }

        if ($now['source'] !== null && $now['source'] !== $before['source']) {
            return ['say' => 'store_source', 'source' => $now['source'], 'price' => $now['price']];
        }

        if ($now['stock'] !== $before['stock']) {
            return ['say' => 'store_stock', 'from' => $before['stock'], 'to' => $now['stock']];
        }

        return ['say' => 'store_again', 'price' => $now['price']];
    }

    /**
     * Why a product is out of the store: the backend's reason, or not_drop_shippable where the merchant's choice to sell only drop-ship took it out.
     *
     * @param array<string,mixed> $entry The store entry.
     *
     * @return string The reason, or '' where none was kept.
     */
    private static function whyHidden(array $entry): string {

        $whyHidden = self::text($entry['why_hidden'] ?? null);

        return $whyHidden === 'no_offers' && self::text($entry['reason'] ?? null) === 'drop_ship_only' ? 'not_drop_shippable' : $whyHidden;
    }

    /**
     * Why a store change happened: the reason, and the setting the merchant changed with its new value where it was kept.
     *
     * @param array<string,mixed> $entry The store entry.
     *
     * @return array{reason: string, setting: array{key: string, value: mixed}|null} The reason.
     */
    public static function why(array $entry): array {

        $setting = is_array($entry['setting'] ?? null) && is_string($entry['setting']['key'] ?? null)
            ? ['key' => $entry['setting']['key'], 'value' => $entry['setting']['value'] ?? null]
            : null;

        return ['reason' => self::text($entry['reason'] ?? null), 'setting' => $setting];
    }

    /**
     * The store's state as an entry or its `previous` carries it.
     *
     * @param array<string,mixed> $state The state.
     *
     * @return array{price: ?string, stock: int, in_store: bool, source: ?array{kind: string, name: string}} The state, read.
     */
    private static function state(array $state): array {

        $price = self::text($state['price'] ?? null);

        return [
            'price'    => $price === '' ? null : $price,
            'stock'    => (int) ($state['stock'] ?? 0),
            'in_store' => ($state['in_store'] ?? false) === true,
            'source'   => self::source($state['source'] ?? null),
        ];
    }

    /**
     * Who a store's price came from: the merchant's own stock, or a distributor by name.
     *
     * @param mixed $source The source, or null.
     *
     * @return array{kind: string, name: string}|null The source, or null for none.
     */
    private static function source($source): ?array {

        if (!is_array($source)) {
            return null;
        }

        if (($source['kind'] ?? '') === 'in_house') {
            return ['kind' => 'in_house', 'name' => ''];
        }

        $name = self::text($source['name'] ?? null);

        return ['kind' => 'distributor', 'name' => $name !== '' ? $name : self::text($source['slug'] ?? null)];
    }

    /**
     * A string from the answer, or '' for anything else.
     *
     * @param mixed $value The value.
     *
     * @return string The text.
     */
    private static function text($value): string {

        return is_string($value) ? $value : '';
    }
}
