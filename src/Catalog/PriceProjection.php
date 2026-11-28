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

namespace Fflmonkey\Feed\Catalog;

use Fflmonkey\Feed\Catalog\FastLane\ProjectionRowReader;

/**
 * One inline row of a `merchant_price.recomputed` payload, and the meta and lookup-table values it implies.
 */
final class PriceProjection {

    /**
     * @readonly
     *
     * @var int
     */
    public $productId;

    /**
     * A decimal string, never a float; null when nothing is sourceable.
     *
     * @readonly
     *
     * @var string|null
     */
    public $price;

    /**
     * @readonly
     *
     * @var int
     */
    public $stock;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $sourcedFrom;

    /**
     * False is the delete signal: the product is drafted, never trashed.
     *
     * @readonly
     *
     * @var bool
     */
    public $isVisible;

    /**
     * The units the shop holds itself, whoever wins; null when the row does not say.
     *
     * @readonly
     *
     * @var int|null
     */
    public $inHouseStock;

    /**
     * The winning source's cost, MAP and MSRP meta, for the figures the row states; empty when it states none.
     *
     * @readonly
     *
     * @var array<string,string>
     */
    public $supplierFigures;

    /**
     * @param int $productId The canonical id.
     * @param string|null $price The shelf price, or null.
     * @param int $stock The units at the winning source.
     * @param string|null $sourcedFrom The winning source, or null.
     * @param bool $isVisible Whether the product is sellable on this store.
     * @param int|null $inHouseStock The units the shop holds itself, or null when unknown.
     * @param array<string,string> $supplierFigures The cost, MAP and MSRP meta the row states.
     */
    private function __construct(int $productId, ?string $price, int $stock, ?string $sourcedFrom, bool $isVisible, ?int $inHouseStock, array $supplierFigures) {

        $this->productId       = $productId;
        $this->price           = $price;
        $this->stock           = $stock;
        $this->sourcedFrom     = $sourcedFrom;
        $this->isVisible       = $isVisible;
        $this->inHouseStock    = $inHouseStock;
        $this->supplierFigures = $supplierFigures;
    }

    /**
     * The projection in one `products[]` entry.
     *
     * @param array<string,mixed> $row The entry.
     *
     * @return self The projection.
     *
     * @throws InvalidPayloadException When the id, the price or the stock is missing or the wrong shape, or a stated cost, MAP or MSRP is not a decimal string.
     */
    public static function fromRow(array $row): self {

        return new self(
            ProjectionRowReader::productId($row),
            ProjectionRowReader::price($row),
            ProjectionRowReader::stock($row),
            ProjectionRowReader::sourcedFrom($row),
            ProjectionRowReader::isVisible($row),
            ProjectionRowReader::inHouseStock($row),
            ProjectionRowReader::supplierFigures($row)
        );
    }

    /**
     * The `products[]` entries of an event payload, unparsed; `product_ids` alone is nothing to apply.
     *
     * @param array<string,mixed> $payload The event payload.
     *
     * @return list<array<string,mixed>> The entries that are objects, or [] when the key is absent or the wrong type.
     */
    public static function rowsIn(array $payload): array {

        $products = $payload['products'] ?? null;

        if (!is_array($products)) {
            return [];
        }

        $rows = [];

        foreach ($products as $row) {
            if (is_array($row)) {
                $rows[] = $row;
            }
        }

        return $rows;
    }

    /**
     * Out of stock when there is nothing to sell, no price to sell it at, or the product is hidden; the slow lane's rule.
     *
     * @return string `instock` or `outofstock`.
     */
    public function stockStatus(): string {

        if (!$this->isVisible || $this->price === null || $this->stock <= 0) {
            return 'outofstock';
        }

        return 'instock';
    }

    /**
     * Published while visible, drafted when not.
     *
     * @return string `publish` or `draft`.
     */
    public function postStatus(): string {

        return $this->isVisible ? 'publish' : 'draft';
    }

    /**
     * Whether WooCommerce manages the stock; always, since the row always states a quantity.
     *
     * @return bool True.
     */
    public function manageStock(): bool {

        return true;
    }

    /**
     * The WooCommerce and plugin meta this projection implies; `_sale_price` is always cleared. The shop's own count is the filing's to write, never this. The cost, MAP and MSRP only when the row states them.
     *
     * @return array<string,string> Meta values by key.
     */
    public function metaValues(): array {

        $shelfPrice = $this->shelfPrice();

        return array_merge([
            '_price'            => $shelfPrice,
            '_regular_price'    => $shelfPrice,
            '_sale_price'       => '',
            '_stock'            => (string) $this->stock,
            '_stock_status'     => $this->stockStatus(),
            '_manage_stock'     => $this->manageStock() ? 'yes' : 'no',
            '_fflmonkey_price'  => $this->price ?? '',
            '_fflmonkey_stock'  => (string) $this->stock,
            '_fflmonkey_source' => $this->sourcedFrom ?? '',
        ], $this->supplierFigures);
    }

    /**
     * The `wp_wc_product_meta_lookup` columns this projection implies, as a full save would write them.
     *
     * @return array{min_price:string|null,max_price:string|null,onsale:int,stock_quantity:int|null,stock_status:string} The columns; prices stay strings, an unpriced product stores ''.
     */
    public function lookupValues(): array {

        $listedPrice = $this->isVisible ? $this->shelfPrice() : null;

        return [
            'min_price'      => $listedPrice,
            'max_price'      => $listedPrice,
            'onsale'         => 0,
            'stock_quantity' => $this->manageStock() ? $this->stock : null,
            'stock_status'   => $this->stockStatus(),
        ];
    }

    /**
     * The price WooCommerce sells at: empty on a hidden row, which WooCommerce cannot sell.
     *
     * @return string The price, or ''.
     */
    private function shelfPrice(): string {

        return $this->isVisible ? ($this->price ?? '') : '';
    }
}
