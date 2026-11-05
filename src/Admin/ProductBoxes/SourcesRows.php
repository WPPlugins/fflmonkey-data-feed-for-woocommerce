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

use Fflmonkey\Feed\Admin\Orders\Sourcing\UsdAmount;

/**
 * The backend's answer about one product's sources as the rows the Distributors tab prints, and what set its price. Pure.
 */
final class SourcesRows {

    public const IN_HOUSE = 'in_house';

    /**
     * Builds the rows and the price from `GET /products/{id}/sources`.
     *
     * @param array<string,mixed> $answer The decoded answer.
     *
     * @return array{rows: list<array<string,mixed>>, price: array<string,string>} The merchant's own stock first, then each distributor.
     */
    public static function fromAnswer(array $answer): array {

        $pricing = is_array($answer['pricing'] ?? null) ? $answer['pricing'] : null;
        $source  = $pricing !== null && is_array($pricing['source'] ?? null) ? $pricing['source'] : [];
        $rows    = [];

        if (is_array($answer['own_stock'] ?? null)) {
            $rows[] = self::ownStockRow($answer['own_stock'], ($source['kind'] ?? '') === self::IN_HOUSE);
        }

        $sources = is_array($answer['sources'] ?? null) ? array_values(array_filter($answer['sources'], 'is_array')) : [];
        $winner  = ($source['kind'] ?? '') === 'distributor' ? self::winningIndex($sources, $source) : null;

        foreach ($sources as $index => $offer) {
            $rows[] = self::distributorRow($offer, $index === $winner);
        }

        return ['rows' => $rows, 'price' => self::price($pricing)];
    }

    /**
     * What the store saved when the backend cannot be asked: the one source its price came from, marked `is_saved`.
     *
     * @param array{source: string, cost: string, map: string, msrp: string, stock: string, price: string} $saved The product's saved values.
     *
     * @return array{rows: list<array<string,mixed>>, price: array<string,string>} One row, or none when nothing names a source.
     */
    public static function fromSaved(array $saved): array {

        $price = ['kind' => 'saved', 'amount' => UsdAmount::format($saved['price'])];

        if ($saved['source'] === '') {
            return ['rows' => [], 'price' => $price];
        }

        $isOwnStock      = $saved['source'] === self::IN_HOUSE;
        $row             = self::row($isOwnStock ? '' : $saved['source'], '', $saved['cost'], $saved['map'], $saved['msrp'], $saved['stock'], '', true, $isOwnStock);
        $row['is_saved'] = true;

        return ['rows' => [$row], 'price' => $price];
    }

    /**
     * The distributor row the price came from: the same distributor and SKU, else the first row of that distributor.
     *
     * @param list<array<string,mixed>> $sources The distributor rows.
     * @param array<string,mixed> $source The winning source.
     *
     * @return int|null Its index, or null when no row is that source.
     */
    private static function winningIndex(array $sources, array $source): ?int {

        $slug        = (string) ($source['slug'] ?? '');
        $sku         = is_string($source['sku'] ?? null) ? $source['sku'] : null;
        $firstOfSlug = null;

        foreach ($sources as $index => $offer) {
            if ((string) ($offer['distributor_slug'] ?? '') !== $slug) {
                continue;
            }

            if ($sku === null || (string) ($offer['distributor_sku'] ?? '') === $sku) {
                return $index;
            }

            $firstOfSlug = $firstOfSlug ?? $index;
        }

        return $firstOfSlug;
    }

    /**
     * One distributor's offer as a row.
     *
     * @param array<string,mixed> $offer The offer.
     * @param bool $isSource Whether the price came from it.
     *
     * @return array<string,mixed> The row.
     */
    private static function distributorRow(array $offer, bool $isSource): array {

        $name = $offer['distributor_name'] ?? $offer['distributor_slug'] ?? '';

        $row = self::row(
            is_string($name) ? $name : '',
            self::text($offer['distributor_sku'] ?? null),
            self::text($offer['cost_price'] ?? null),
            self::text($offer['map_price'] ?? null),
            self::text($offer['msrp_price'] ?? null),
            self::text($offer['stock'] ?? null),
            self::text($offer['last_seen_at'] ?? null),
            $isSource,
            false
        );

        $row['logo_url'] = self::text($offer['logo_url'] ?? null);

        return $row;
    }

    /**
     * The merchant's own stock as a row, with the price it sells at.
     *
     * @param array<string,mixed> $ownStock The own stock.
     * @param bool $isSource Whether the price came from it.
     *
     * @return array<string,mixed> The row.
     */
    private static function ownStockRow(array $ownStock, bool $isSource): array {

        $row             = self::row('', self::text($ownStock['sku'] ?? null), self::text($ownStock['cost_price'] ?? null), '', '', self::text($ownStock['stock'] ?? null), self::text($ownStock['updated_at'] ?? null), $isSource, true);
        $row['sells_at'] = UsdAmount::format(self::text($ownStock['price'] ?? null));

        return $row;
    }

    /**
     * A row in the table's shape: money in dollars, everything else as text.
     *
     * @param string $name The distributor's name; empty for the merchant's own stock.
     * @param string $sku Their SKU.
     * @param string $cost The cost, a decimal string.
     * @param string $map The MAP, a decimal string.
     * @param string $msrp The MSRP, a decimal string.
     * @param string $stock How many they hold.
     * @param string $seen When they last sent it, ISO 8601.
     * @param bool $isSource Whether the price came from it.
     * @param bool $isOwnStock Whether it is the merchant's own stock.
     *
     * @return array<string,mixed> The row.
     */
    private static function row(string $name, string $sku, string $cost, string $map, string $msrp, string $stock, string $seen, bool $isSource, bool $isOwnStock): array {

        return [
            'name'         => $name,
            'sku'          => $sku,
            'cost'         => UsdAmount::format($cost),
            'map'          => UsdAmount::format($map),
            'msrp'         => UsdAmount::format($msrp),
            'stock'        => $stock,
            'seen'         => $seen,
            'is_source'    => $isSource,
            'is_own_stock' => $isOwnStock,
            'sells_at'     => '',
            'is_saved'     => false,
            'logo_url'     => '',
        ];
    }

    /**
     * What set the price: the kind of answer and the facts its sentence names.
     *
     * @param array<string,mixed>|null $pricing The answer's price explanation.
     *
     * @return array<string,string> `kind` is `unpriced`, `hidden`, `own_stock`, `rule`, `default_margin` or `at_cost`.
     */
    private static function price(?array $pricing): array {

        if ($pricing === null) {
            return ['kind' => 'unpriced', 'amount' => ''];
        }

        $amount = UsdAmount::format(self::text($pricing['your_price'] ?? null));

        if (($pricing['in_store'] ?? false) !== true) {
            return ['kind' => 'hidden', 'amount' => $amount, 'why_hidden' => self::text($pricing['why_hidden'] ?? null)];
        }

        $source = is_array($pricing['source'] ?? null) ? $pricing['source'] : [];
        $name   = self::text($source['name'] ?? null);

        if (($source['kind'] ?? '') === self::IN_HOUSE || ($pricing['rules_apply'] ?? true) === false) {
            return ['kind' => 'own_stock', 'amount' => $amount];
        }

        if (is_array($pricing['rule'] ?? null)) {
            return ['kind' => 'rule', 'amount' => $amount, 'source' => $name, 'rule' => self::text($pricing['rule']['name'] ?? null)];
        }

        $margin = self::text($pricing['default_margin'] ?? null);

        if ($margin !== '') {
            return ['kind' => 'default_margin', 'amount' => $amount, 'source' => $name, 'margin' => $margin];
        }

        return ['kind' => 'at_cost', 'amount' => $amount, 'source' => $name];
    }

    /**
     * A scalar from the answer as text; anything else as empty.
     *
     * @param mixed $value The value.
     *
     * @return string The text.
     */
    private static function text($value): string {

        return is_scalar($value) && !is_bool($value) ? (string) $value : '';
    }
}
