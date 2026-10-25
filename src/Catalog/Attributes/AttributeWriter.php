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

namespace Fflmonkey\Feed\Catalog\Attributes;

use WC_Product_Attribute;

/**
 * Turns a product's mapped attributes into WooCommerce attributes: filters global, the rest local.
 */
final class AttributeWriter {

    /**
     * @readonly
     *
     * @var FilterListStore
     */
    private $filters;

    /**
     * @readonly
     *
     * @var GlobalAttributes
     */
    private $globals;

    /**
     * @readonly
     *
     * @var AttributeTerms
     */
    private $terms;

    /**
     * @readonly
     *
     * @var AttributePlan
     */
    private $plan;

    /**
     * Wires the writer; each collaborator is made when null.
     *
     * @param FilterListStore|null $filters The filter list kept.
     * @param GlobalAttributes|null $globals Finds or makes global attributes.
     * @param AttributeTerms|null $terms Finds or makes their terms.
     */
    public function __construct(?FilterListStore $filters = null, ?GlobalAttributes $globals = null, ?AttributeTerms $terms = null) {

        $this->filters = $filters ?? new FilterListStore();
        $this->globals = $globals ?? new GlobalAttributes();
        $this->terms   = $terms ?? new AttributeTerms();
        $this->plan    = new AttributePlan();
    }

    /**
     * The product's attributes, in the mapped order.
     *
     * @param list<array{name: string, slug: string, options: list<string>}> $attributes The mapped attributes.
     *
     * @return list<WC_Product_Attribute> The attributes to set on the product.
     */
    public function attributes(array $attributes): array {

        $written = [];

        foreach ($this->plan->plan($attributes, $this->filters->current()) as $position => $planned) {
            $global = $planned['isGlobal'] ? $this->globalAttribute($planned, $position) : null;

            $written[] = $global ?? $this->localAttribute($planned, $position);
        }

        return $written;
    }

    /**
     * A filter as a global attribute, its values as terms.
     *
     * @param array{name: string, slug: string, options: list<string>, isGlobal: bool} $planned The planned attribute.
     * @param int $position Its place on the product.
     *
     * @return WC_Product_Attribute|null The attribute, or null when the attribute or a term could not be made.
     */
    private function globalAttribute(array $planned, int $position): ?WC_Product_Attribute {

        $global = $this->globals->resolve($planned['slug'], $planned['name']);

        if ($global === null) {
            return null;
        }

        $termIds = [];

        foreach ($planned['options'] as $value) {
            $termId = $this->terms->termId($global['taxonomy'], $value, $global['isMade']);

            if ($termId === null) {
                return null;
            }

            $termIds[] = $termId;
        }

        $attribute = new WC_Product_Attribute();
        $attribute->set_id($global['id']);
        $attribute->set_name($global['taxonomy']);
        $attribute->set_options($termIds);
        $attribute->set_position($position);
        $attribute->set_visible(true);
        $attribute->set_variation(false);

        return $attribute;
    }

    /**
     * An attribute as text on the product.
     *
     * @param array{name: string, slug: string, options: list<string>, isGlobal: bool} $planned The planned attribute.
     * @param int $position Its place on the product.
     *
     * @return WC_Product_Attribute The attribute.
     */
    private function localAttribute(array $planned, int $position): WC_Product_Attribute {

        $attribute = new WC_Product_Attribute();
        // Id 0 is a custom product attribute, not a global taxonomy.
        $attribute->set_id(0);
        $attribute->set_name($planned['name']);
        $attribute->set_options($planned['options']);
        $attribute->set_position($position);
        $attribute->set_visible(true);
        $attribute->set_variation(false);

        return $attribute;
    }
}
