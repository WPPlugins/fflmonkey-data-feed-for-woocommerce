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

namespace Fflmonkey\Feed\Admin\Orders\Compliance;

/**
 * What an order's compliance notice says, from its lines and the backend's answer for its state: the backend's lead and note, a line and the law for each restricted product under the store's own name, and the items that are them.
 */
final class ComplianceNotice {

    /**
     * The notice for one order, or null when nothing in it is restricted there or the answer has no words for it.
     *
     * @param string $state The two-letter state the order ships to.
     * @param list<array{item_id: int, name: string, canonical_id: int}> $lines The order's catalogue lines.
     * @param array<string, mixed> $answer The backend's answer, as ComplianceClient gives it.
     *
     * @return array{state: string, state_name: string, lead: string, note: string, products: list<array{name: string, line: string, law: string}>, item_ids: list<int>}|null The notice.
     */
    public static function build(string $state, array $lines, array $answer): ?array {

        $words = $answer['notice'] ?? null;

        if (!is_array($words) || !is_string($words['lead'] ?? null) || $words['lead'] === '') {
            return null;
        }

        $products   = is_array($answer['products'] ?? null) ? $answer['products'] : [];
        $restricted = [];
        $itemIds    = [];

        foreach ($lines as $line) {
            $product = $products[$line['canonical_id']] ?? null;

            if (!is_array($product) || !is_string($product['line'] ?? null) || $product['line'] === '') {
                continue;
            }

            $itemIds[]                         = $line['item_id'];
            $restricted[$line['canonical_id']] = $restricted[$line['canonical_id']] ?? [
                'name' => $line['name'],
                'line' => $product['line'],
                'law'  => is_string($product['law'] ?? null) ? $product['law'] : '',
            ];
        }

        if ($restricted === []) {
            return null;
        }

        return [
            'state'      => $state,
            'state_name' => is_string($answer['state_name'] ?? null) && $answer['state_name'] !== '' ? $answer['state_name'] : $state,
            'lead'       => $words['lead'],
            'note'       => is_string($words['note'] ?? null) ? $words['note'] : '',
            'products'   => array_values($restricted),
            'item_ids'   => $itemIds,
        ];
    }
}
