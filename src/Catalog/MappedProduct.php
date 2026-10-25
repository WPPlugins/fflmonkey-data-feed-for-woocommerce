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

/**
 * The mapper's output: a description of a WooCommerce product with every decision made, not a `WC_Product`.
 */
final class MappedProduct {

    /**
     * @readonly
     *
     * @var int
     */
    public $canonicalId;

    /**
     * @var string
     *
     * @readonly
     */
    public $sku;

    /**
     * Always a string: leading zeros are significant.
     *
     * @var string
     *
     * @readonly
     */
    public $upc;

    /**
     * @readonly
     *
     * @var string
     */
    public $name;

    /**
     * @readonly
     *
     * @var string
     */
    public $description;

    /**
     * @readonly
     *
     * @var string
     */
    public $shortDescription;

    /**
     * Draft is the delete signal.
     *
     * @var 'publish'|'draft'
     *
     * @readonly
     */
    public $status;

    /**
     * @var 'visible'|'hidden'
     *
     * @readonly
     */
    public $catalogVisibility;

    /**
     * A decimal string, or null when unpriced.
     *
     * @var string|null
     *
     * @readonly
     */
    public $regularPrice;

    /**
     * @readonly
     *
     * @var bool
     */
    public $manageStock;

    /**
     * @readonly
     *
     * @var int|null
     */
    public $stockQuantity;

    /**
     * @var 'instock'|'outofstock'
     *
     * @readonly
     */
    public $stockStatus;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $weight;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $length;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $width;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $height;

    /**
     * @var list<array{name: string, slug: string, options: list<string>}>
     *
     * @readonly
     */
    public $attributes;

    /**
     * Root to leaf slugs.
     *
     * @var list<string>
     *
     * @readonly
     */
    public $categoryPath;

    /**
     * One entry per photograph, primary first; CDN URLs, never downloaded.
     *
     * @var list<array{url: string, primary: bool, placeholder: bool, content_sha: string|null, width: int|null, height: int|null, variants: array<string, array{url: string, width: int|null, height: int|null}>}>
     *
     * @readonly
     */
    public $images;

    /**
     * @var array<string, string>
     *
     * @readonly
     */
    public $meta;

    /**
     * @param int $canonicalId The canonical product id.
     * @param string $sku The SKU, e.g. "FFL-764503026751".
     * @param string $upc The UPC, always a string.
     * @param string $name The title.
     * @param string $description The long description.
     * @param string $shortDescription The short description.
     * @param 'publish'|'draft' $status The post status; draft is the delete signal.
     * @param 'visible'|'hidden' $catalogVisibility The catalog visibility.
     * @param string|null $regularPrice The regular price as a decimal string, or null when unpriced.
     * @param bool $manageStock Whether WooCommerce manages the stock.
     * @param int|null $stockQuantity The stock quantity, or null when unmanaged.
     * @param 'instock'|'outofstock' $stockStatus The stock status.
     * @param string|null $weight The weight as a decimal string, or null.
     * @param string|null $length The length as a decimal string, or null.
     * @param string|null $width The width as a decimal string, or null.
     * @param string|null $height The height as a decimal string, or null.
     * @param list<array{name:string,slug:string,options:list<string>}> $attributes The attributes.
     * @param list<string> $categoryPath Root to leaf slugs.
     * @param list<array{url:string,primary:bool,placeholder:bool,content_sha:string|null,width:int|null,height:int|null,variants:array<string,array{url:string,width:int|null,height:int|null}>}> $images One entry per photograph, primary first.
     * @param array<string,string> $meta The `_fflmonkey_*` meta, all string-valued.
     */
    public function __construct(
        int $canonicalId,
        string $sku,
        string $upc,
        string $name,
        string $description,
        string $shortDescription,
        string $status,
        string $catalogVisibility,
        ?string $regularPrice,
        bool $manageStock,
        ?int $stockQuantity,
        string $stockStatus,
        ?string $weight,
        ?string $length,
        ?string $width,
        ?string $height,
        array $attributes,
        array $categoryPath,
        array $images,
        array $meta
    ) {

        $this->canonicalId       = $canonicalId;
        $this->sku               = $sku;
        $this->upc               = $upc;
        $this->name              = $name;
        $this->description       = $description;
        $this->shortDescription  = $shortDescription;
        $this->status            = $status;
        $this->catalogVisibility = $catalogVisibility;
        $this->regularPrice      = $regularPrice;
        $this->manageStock       = $manageStock;
        $this->stockQuantity     = $stockQuantity;
        $this->stockStatus       = $stockStatus;
        $this->weight            = $weight;
        $this->length            = $length;
        $this->width             = $width;
        $this->height            = $height;
        $this->attributes        = $attributes;
        $this->categoryPath      = $categoryPath;
        $this->images            = $images;
        $this->meta              = $meta;
    }

    /**
     * The image flagged primary.
     *
     * @return array{url:string,primary:bool,placeholder:bool,content_sha:string|null,width:int|null,height:int|null,variants:array<string,array{url:string,width:int|null,height:int|null}>}|null The image, or null when none is flagged.
     */
    public function primaryImage(): ?array {

        foreach ($this->images as $image) {
            if ($image['primary']) {
                return $image;
            }
        }

        return null;
    }

    /**
     * Every image not flagged primary, in order.
     *
     * @return list<array{url:string,primary:bool,placeholder:bool,content_sha:string|null,width:int|null,height:int|null,variants:array<string,array{url:string,width:int|null,height:int|null}>}> The gallery images.
     */
    public function galleryImages(): array {

        return array_values(array_filter($this->images, static function (array $image): bool {

            return !$image['primary'];
        }));
    }

    /**
     * Whether the product is published.
     *
     * @return bool True for `publish`.
     */
    public function isVisible(): bool {

        return $this->status === 'publish';
    }

    /**
     * Every field by its snake_case key.
     *
     * @return array<string,mixed> The fields.
     */
    public function toArray(): array {

        return [
            'canonical_id'       => $this->canonicalId,
            'sku'                => $this->sku,
            'upc'                => $this->upc,
            'name'               => $this->name,
            'description'        => $this->description,
            'short_description'  => $this->shortDescription,
            'status'             => $this->status,
            'catalog_visibility' => $this->catalogVisibility,
            'regular_price'      => $this->regularPrice,
            'manage_stock'       => $this->manageStock,
            'stock_quantity'     => $this->stockQuantity,
            'stock_status'       => $this->stockStatus,
            'weight'             => $this->weight,
            'length'             => $this->length,
            'width'              => $this->width,
            'height'             => $this->height,
            'attributes'         => $this->attributes,
            'category_path'      => $this->categoryPath,
            'images'             => $this->images,
            'meta'               => $this->meta,
        ];
    }
}
