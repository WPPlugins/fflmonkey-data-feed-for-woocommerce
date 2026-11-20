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

namespace Fflmonkey\Feed\Catalog\Mapping;

use Fflmonkey\Feed\Catalog\InvalidPayloadException;
use Fflmonkey\Feed\Catalog\Attributes\InStoreAttribute;
use Fflmonkey\Feed\Catalog\FastLane\ProjectionRowReader;

/**
 * Reads the `_fflmonkey_*` post meta block out of a catalog payload; every value is a string.
 */
final class PayloadMeta {

    /** Payload fields kept as provenance meta when they are present. */
    private const PROVENANCE_FIELDS = [
        'manufacturer'  => '_fflmonkey_manufacturer',
        'product_class' => '_fflmonkey_product_class',
    ];

    /**
     * @var PayloadMoney
     */
    private $money;

    /**
     * Wires the reader for the supplier price fields.
     *
     * @param PayloadMoney $money Reads decimal-string fields.
     */
    public function __construct(PayloadMoney $money) {

        $this->money = $money;
    }

    /**
     * The meta block: identity, price, stock, source, supplier figures and compliance flags, then the shop's own count when stated, then any provenance.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     * @param int $canonicalId The canonical product id already read.
     * @param string $upc The UPC already read.
     * @param string|null $price The regular price already read, or null when unpriced.
     * @param int|null $stock The stock quantity already read, or null when unmanaged.
     *
     * @return array<string,string> Meta values keyed by meta key.
     *
     * @throws InvalidPayloadException When cost_price, map_price or msrp_price is not a decimal string.
     */
    public function read(array $payload, int $canonicalId, string $upc, ?string $price, ?int $stock): array {

        $meta = [
            '_fflmonkey_canonical_id'  => (string) $canonicalId,
            '_fflmonkey_upc'           => $upc,
            '_fflmonkey_price'         => $price ?? '',
            '_fflmonkey_stock'         => $stock === null ? '' : (string) $stock,
            '_fflmonkey_source'        => PayloadScalar::string($payload['sourced_from'] ?? ''),
            '_fflmonkey_cost_price'    => $this->money->read($payload, 'cost_price') ?? '',
            '_fflmonkey_map_price'     => $this->money->read($payload, 'map_price') ?? '',
            '_fflmonkey_msrp_price'    => $this->money->read($payload, 'msrp_price') ?? '',
            '_fflmonkey_requires_ffl'  => $this->yesNo($payload['requires_ffl'] ?? null),
            '_fflmonkey_requires_sot'  => $this->yesNo($payload['requires_sot'] ?? null),
            '_fflmonkey_is_ammunition' => $this->yesNo($payload['is_ammunition'] ?? null),
        ];

        $inHouseStock = ProjectionRowReader::inHouseStock($payload);

        if ($inHouseStock !== null) {
            $meta[InStoreAttribute::META] = (string) $inHouseStock;
        }

        return array_merge($meta, $this->provenance($payload));
    }

    /**
     * The provenance fields that are present as non-blank strings, trimmed.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     *
     * @return array<string,string> Meta values keyed by meta key.
     */
    private function provenance(array $payload): array {

        $meta = [];

        foreach (self::PROVENANCE_FIELDS as $field => $metaKey) {
            $value = $payload[$field] ?? null;

            if (is_string($value) && trim($value) !== '') {
                $meta[$metaKey] = trim($value);
            }
        }

        return $meta;
    }

    /**
     * WooCommerce's convention for boolean meta: only `true` is `yes`.
     *
     * @param mixed $value The raw flag.
     *
     * @return string `yes` or `no`.
     */
    private function yesNo($value): string {

        return $value === true ? 'yes' : 'no';
    }
}
