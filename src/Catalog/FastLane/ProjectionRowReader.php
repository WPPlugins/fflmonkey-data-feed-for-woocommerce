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

namespace Fflmonkey\Feed\Catalog\FastLane;

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped
// phpcs:disable WordPress.PHP.DevelopmentFunctions.error_log_var_export

use Fflmonkey\Feed\Catalog\Mapping\PayloadMoney;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;
use Fflmonkey\Feed\Catalog\Mapping\PayloadIdentity;

/**
 * Reads the fields of one inline `products[]` row of a `merchant_price.recomputed` payload.
 */
final class ProjectionRowReader {

    /** The row fields of the winning source's figures, and the meta each is kept in. */
    public const SUPPLIER_FIGURES = [
        'cost_price' => '_fflmonkey_cost_price',
        'map_price'  => '_fflmonkey_map_price',
        'msrp_price' => '_fflmonkey_msrp_price',
    ];

    /**
     * The canonical product id, read as the slow lane reads it.
     *
     * @param array<string,mixed> $row The row.
     *
     * @return int The positive canonical id.
     *
     * @throws InvalidPayloadException When product_id is missing, not positive or not numeric.
     */
    public static function productId(array $row): int {

        return (new PayloadIdentity())->requireProductId($row);
    }

    /**
     * The shelf price as the decimal string it arrived as, read as the slow lane reads it.
     *
     * @param array<string,mixed> $row The row.
     *
     * @return string|null The decimal string, or null when nothing is sourceable.
     *
     * @throws InvalidPayloadException When the price is a float, another non-string, or not a decimal string.
     */
    public static function price(array $row): ?string {

        return (new PayloadMoney())->read($row, 'price');
    }

    /**
     * The units at the winning source; required, with no safe default.
     *
     * @param array<string,mixed> $row The row.
     *
     * @return int The quantity as given, negative included.
     *
     * @throws InvalidPayloadException When stock is missing or not an integer.
     */
    public static function stock(array $row): int {

        $stock = $row['stock'] ?? null;

        if (is_int($stock)) {
            return $stock;
        }

        if (is_string($stock) && preg_match('/^-?\d+$/', trim($stock)) === 1) {
            return (int) trim($stock);
        }

        if ($stock === null) {
            throw InvalidPayloadException::missingField('stock');
        }

        throw InvalidPayloadException::badField('stock', $stock, 'an integer');
    }

    /**
     * The winning source: a distributor slug or 'in_house'.
     *
     * @param array<string,mixed> $row The row.
     *
     * @return string|null The trimmed source, or null when absent, blank or not a string.
     */
    public static function sourcedFrom(array $row): ?string {

        $value = $row['sourced_from'] ?? null;

        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }

    /**
     * The units the shop holds in its own inventory, whoever sets the price.
     *
     * @param array<string,mixed> $row The row, or a catalog product.
     *
     * @return int|null The count, or null when the row does not state it as an integer.
     */
    public static function inHouseStock(array $row): ?int {

        $count = $row['in_house_stock'] ?? null;

        return is_int($count) ? $count : null;
    }

    /**
     * The winning source's cost, MAP and MSRP as their meta, for the keys the row states.
     *
     * @param array<string,mixed> $row The row.
     *
     * @return array<string,string> Meta values by key; a key the row leaves out is left out, a null one is ''.
     *
     * @throws InvalidPayloadException When a stated figure is a float or not a decimal string.
     */
    public static function supplierFigures(array $row): array {

        $money   = new PayloadMoney();
        $figures = [];

        foreach (self::SUPPLIER_FIGURES as $field => $metaKey) {
            if (array_key_exists($field, $row)) {
                $figures[$metaKey] = $money->read($row, $field) ?? '';
            }
        }

        return $figures;
    }

    /**
     * Whether the product is sellable on this store; only a literal false hides it.
     *
     * @param array<string,mixed> $row The row.
     *
     * @return bool False for `is_visible: false`, true otherwise and when absent.
     */
    public static function isVisible(array $row): bool {

        return !array_key_exists('is_visible', $row) || $row['is_visible'] !== false;
    }
}
