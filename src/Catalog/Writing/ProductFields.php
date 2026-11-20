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

namespace Fflmonkey\Feed\Catalog\Writing;

use WC_Product;
use WC_Data_Exception;
use WC_Product_Attribute;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\MappedProduct;
use Fflmonkey\Feed\Catalog\Attributes\AttributeWriter;
use Fflmonkey\Feed\Catalog\Attributes\InStoreAttribute;
use Fflmonkey\Feed\Catalog\Attributes\AttributeListComparison;

/**
 * Copies a MappedProduct's fields onto a WC_Product.
 */
final class ProductFields {

    /**
     * @readonly
     *
     * @var AttributeWriter
     */
    private $attributes;

    /**
     * Wires the fields.
     *
     * @param AttributeWriter|null $attributes Turns mapped attributes into WooCommerce ones; made when null.
     */
    public function __construct(?AttributeWriter $attributes = null) {

        $this->attributes = $attributes ?? new AttributeWriter();
    }

    /**
     * Applies every field: identity, content, pricing, stock, dimensions, attributes and meta.
     *
     * @param WC_Product $product The product to write onto.
     * @param MappedProduct $mapped The fields, already decided.
     *
     * @return void
     */
    public function apply(WC_Product $product, MappedProduct $mapped): void {

        $this->applyIdentity($product, $mapped);
        $this->applyContent($product, $mapped);
        $this->applyPricing($product, $mapped);
        $this->applyStock($product, $mapped);
        $this->applyPhysical($product, $mapped);
        $this->applyAttributes($product, $mapped);
        $this->applyMeta($product, $mapped);
    }

    /**
     * Sets the name, status, visibility and SKU; a SKU another product owns is logged and left.
     *
     * @param WC_Product $product The product to write onto.
     * @param MappedProduct $mapped The fields, already decided.
     *
     * @return void
     */
    private function applyIdentity(WC_Product $product, MappedProduct $mapped): void {

        $product->set_name(wp_strip_all_tags($mapped->name));
        $product->set_status($mapped->status);
        $product->set_catalog_visibility($mapped->catalogVisibility);

        try {
            if ($product->get_sku() !== $mapped->sku) {
                $product->set_sku($mapped->sku);
            }
        } catch (WC_Data_Exception $exception) {
            PluginLog::write('warning', sprintf(
                'SKU "%s" is already in use; product %d synced without it (%s).',
                $mapped->sku,
                $mapped->canonicalId,
                $exception->getMessage()
            ));
        }
    }

    /**
     * Sets the descriptions, run through kses once more.
     *
     * @param WC_Product $product The product to write onto.
     * @param MappedProduct $mapped The fields, already decided.
     *
     * @return void
     */
    private function applyContent(WC_Product $product, MappedProduct $mapped): void {

        $product->set_description(wp_kses_post($mapped->description));
        $product->set_short_description(wp_kses_post($mapped->shortDescription));
    }

    /**
     * Sets the price as the decimal string the backend sent, or clears it.
     *
     * @param WC_Product $product The product to write onto.
     * @param MappedProduct $mapped The fields, already decided.
     *
     * @return void
     */
    private function applyPricing(WC_Product $product, MappedProduct $mapped): void {

        if ($mapped->regularPrice === null) {
            $product->set_regular_price('');
            $product->set_price('');

            return;
        }

        $product->set_regular_price($mapped->regularPrice);
        $product->set_price($mapped->regularPrice);
    }

    /**
     * Sets stock management, the quantity and the status.
     *
     * @param WC_Product $product The product to write onto.
     * @param MappedProduct $mapped The fields, already decided.
     *
     * @return void
     */
    private function applyStock(WC_Product $product, MappedProduct $mapped): void {

        $product->set_manage_stock($mapped->manageStock);

        if ($mapped->manageStock) {
            $product->set_stock_quantity($mapped->stockQuantity);
        } else {
            $product->set_stock_quantity(null);
        }

        $product->set_stock_status($mapped->stockStatus);
    }

    /**
     * Sets the weight and dimensions, blank when unknown.
     *
     * @param WC_Product $product The product to write onto.
     * @param MappedProduct $mapped The fields, already decided.
     *
     * @return void
     */
    private function applyPhysical(WC_Product $product, MappedProduct $mapped): void {

        $product->set_weight($mapped->weight ?? '');
        $product->set_length($mapped->length ?? '');
        $product->set_width($mapped->width ?? '');
        $product->set_height($mapped->height ?? '');
    }

    /**
     * Replaces the attributes with the mapped ones, in the mapped order.
     *
     * @param WC_Product $product The product to write onto.
     * @param MappedProduct $mapped The fields, already decided.
     *
     * @return void
     */
    private function applyAttributes(WC_Product $product, MappedProduct $mapped): void {

        $this->applyAttributeList($product, $mapped->attributes);
    }

    /**
     * Replaces the attributes: the storefront filters as global attributes, the rest as text.
     *
     * @param WC_Product $product The product to write onto.
     * @param list<array{name: string, slug: string, options: list<string>}> $attributes The mapped attributes.
     *
     * @return void
     */
    public function applyAttributeList(WC_Product $product, array $attributes): void {

        $product->set_attributes($this->attributes->attributes($attributes));
    }

    /**
     * Replaces the attributes only when the product would store different ones.
     *
     * @param WC_Product $product The product to write onto.
     * @param list<array{name: string, slug: string, options: list<string>}> $attributes The mapped attributes.
     *
     * @return bool True when they were replaced.
     */
    public function replaceAttributes(WC_Product $product, array $attributes): bool {

        $next = $this->attributes->attributes($attributes);

        if (AttributeListComparison::same(self::dataOf($product->get_attributes()), self::dataOf($next))) {
            return false;
        }

        $product->set_attributes($next);

        return true;
    }

    /**
     * Records the shop's own count the In store filing is written from: always when the product is saved anyway, else only when the count stored is on the other side of zero.
     *
     * @param WC_Product $product The product to write onto.
     * @param int|null $inHouseStock The count the catalog states, or null when it does not.
     * @param bool $isSavedAnyway Whether the product is saved anyway.
     *
     * @return bool True when it was recorded.
     */
    public function recordInHouseStock(WC_Product $product, ?int $inHouseStock, bool $isSavedAnyway): bool {

        if ($inHouseStock === null) {
            return false;
        }

        $stored = (int) $product->get_meta(InStoreAttribute::META);

        if (!$isSavedAnyway && InStoreAttribute::isInStore($stored) === InStoreAttribute::isInStore($inHouseStock)) {
            return false;
        }

        $product->update_meta_data(InStoreAttribute::META, (string) $inHouseStock);

        return true;
    }

    /**
     * The attributes' data, as WooCommerce stores it.
     *
     * @param array<mixed> $attributes The product's attributes.
     *
     * @return list<array<string, mixed>> Each attribute's data.
     */
    private static function dataOf(array $attributes): array {

        $data = [];

        foreach ($attributes as $attribute) {
            if ($attribute instanceof WC_Product_Attribute) {
                $data[] = $attribute->get_data();
            }
        }

        return $data;
    }

    /**
     * Writes the mapped meta and the image URLs the catalog states.
     *
     * @param WC_Product $product The product to write onto.
     * @param MappedProduct $mapped The fields, already decided.
     *
     * @return void
     */
    private function applyMeta(WC_Product $product, MappedProduct $mapped): void {

        foreach ($mapped->meta as $key => $value) {
            $product->update_meta_data($key, $value);
        }

        $primary = $mapped->primaryImage();
        $product->update_meta_data('_fflmonkey_primary_image_url', $primary['url'] ?? '');
        $product->update_meta_data(
            '_fflmonkey_gallery_image_urls',
            array_column($mapped->galleryImages(), 'url')
        );
    }
}
