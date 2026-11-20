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

use Fflmonkey\Feed\Catalog\Mapping\PayloadMeta;
use Fflmonkey\Feed\Catalog\Mapping\PayloadMoney;
use Fflmonkey\Feed\Catalog\Mapping\PayloadStock;
use Fflmonkey\Feed\Catalog\Mapping\PayloadImages;
use Fflmonkey\Feed\Catalog\Mapping\PayloadScalar;
use Fflmonkey\Feed\Catalog\Mapping\PayloadIdentity;
use Fflmonkey\Feed\Catalog\Mapping\PayloadAttributes;
use Fflmonkey\Feed\Catalog\Mapping\PayloadCategories;
use Fflmonkey\Feed\Catalog\Attributes\InStoreAttribute;
use Fflmonkey\Feed\Catalog\FastLane\ProjectionRowReader;
use Fflmonkey\Feed\Catalog\Mapping\PayloadImageVariants;

/**
 * Maps one catalog read-API product payload to a MappedProduct. A pure function: no WordPress, no database, no clock.
 */
final class ProductMapper {

    /**
     * @var PayloadIdentity
     */
    private $identity;

    /**
     * @var PayloadMoney
     */
    private $money;

    /**
     * @var PayloadStock
     */
    private $stock;

    /**
     * @var PayloadAttributes
     */
    private $attributes;

    /**
     * @var PayloadCategories
     */
    private $categories;

    /**
     * @var PayloadImages
     */
    private $images;

    /**
     * @var PayloadMeta
     */
    private $meta;

    /**
     * Wires a reader for each part of the payload.
     */
    public function __construct() {

        $this->identity   = new PayloadIdentity();
        $this->money      = new PayloadMoney();
        $this->stock      = new PayloadStock();
        $this->attributes = new PayloadAttributes();
        $this->categories = new PayloadCategories();
        $this->images     = new PayloadImages(new PayloadImageVariants());
        $this->meta       = new PayloadMeta($this->money);
    }

    /**
     * Maps one product entry from `GET /v1/license/{id}/catalog`.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     *
     * @return MappedProduct Every field the writer needs, decided.
     *
     * @throws InvalidPayloadException When an identity field is missing or malformed, or a money field is not a decimal string.
     */
    public function map(array $payload): MappedProduct {

        $canonicalId = $this->identity->requireProductId($payload);
        $upc         = $this->identity->requireUpc($payload);
        $isVisible   = $this->isVisible($payload);
        $stock       = $this->stock->quantity($payload['stock'] ?? null);
        $price       = $this->money->read($payload, 'price');

        return new MappedProduct(
            $canonicalId,
            $this->identity->sku($payload, $upc),
            $upc,
            $this->identity->name($payload, $upc),
            PayloadScalar::string($payload['description'] ?? ''),
            PayloadScalar::string($payload['resume'] ?? ''),
            $isVisible ? 'publish' : 'draft',
            $isVisible ? 'visible' : 'hidden',
            $price,
            $stock !== null,
            $stock,
            $this->stock->status($stock, $price, $isVisible),
            $this->money->read($payload, 'weight'),
            $this->money->dimension($payload, 'length'),
            $this->money->dimension($payload, 'width'),
            $this->money->dimension($payload, 'height'),
            InStoreAttribute::apply($this->attributes->read($payload['attributes'] ?? []), ProjectionRowReader::inHouseStock($payload)),
            $this->categories->path($payload),
            $this->images->read($payload['images'] ?? []),
            $this->meta->read($payload, $canonicalId, $upc, $price, $stock)
        );
    }

    /**
     * The product's root-to-leaf category slugs, read exactly as `map()` reads them.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     *
     * @return list<string> Cumulative dot-namespaced slugs, root first; empty when the product is uncategorised.
     */
    public function categoryPath(array $payload): array {

        return $this->categories->path($payload);
    }

    /**
     * Whether the product is sellable on this store: `false` is the draft signal, and an absent flag counts as visible.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     *
     * @return bool True unless `is_visible` is exactly false.
     */
    private function isVisible(array $payload): bool {

        return !array_key_exists('is_visible', $payload) || $payload['is_visible'] !== false;
    }
}
