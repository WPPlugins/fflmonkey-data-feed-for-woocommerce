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

use WP_Error;
use Fflmonkey\Feed\Support\PluginLog;

/**
 * Finds or makes the global attribute (Products > Attributes) a filter is filed under.
 */
final class GlobalAttributes {

    /** The type of a plain attribute, the only kind a filter is filed under. */
    private const PLAIN_TYPE = 'select';

    /** @var array<string, array{id: int, taxonomy: string, isMade: bool}|false> */
    private static $resolved = [];

    /**
     * @readonly
     *
     * @var MadeAttributes
     */
    private $made;

    /**
     * Wires the record of the attributes the plugin made.
     *
     * @param MadeAttributes|null $made The record, or a new one.
     */
    public function __construct(?MadeAttributes $made = null) {

        $this->made = $made ?? new MadeAttributes();
    }

    /**
     * The global attribute for a filter: the store's own plain one with that slug or name, else a new one.
     *
     * @param string $slug The filter's slug.
     * @param string $name The filter's name.
     *
     * @return array{id: int, taxonomy: string, isMade: bool}|null The attribute id, its taxonomy and whether the plugin made it, or null when none could be made.
     */
    public function resolve(string $slug, string $name): ?array {

        if (!isset(self::$resolved[$slug])) {
            self::$resolved[$slug] = $this->lookup($slug, $name);
        }

        $resolved = self::$resolved[$slug];

        if ($resolved === false) {
            return null;
        }

        $this->ensureRegistered($resolved, $name);

        return $resolved;
    }

    /**
     * Forgets the request's answers.
     *
     * @return void
     */
    public static function flush(): void {

        self::$resolved = [];
    }

    /**
     * The store's plain attribute, else a new one, else none.
     *
     * @param string $slug The filter's slug.
     * @param string $name The filter's name.
     *
     * @return array{id: int, taxonomy: string, isMade: bool}|false The attribute, or false when the filter stays on products as text.
     */
    private function lookup(string $slug, string $name) {

        $found = $this->find($slug, $name);

        if ($found !== null) {
            return $found;
        }

        if ($this->isSlugTaken($slug)) {
            PluginLog::write('warning', sprintf('Attribute "%s" is one of the store\'s own attributes of another type and stays on products as text.', $slug));

            return false;
        }

        return $this->create($slug, $name) ?? false;
    }

    /**
     * The store's plain attribute with this slug, or with this name in any case.
     *
     * @param string $slug The filter's slug.
     * @param string $name The filter's name.
     *
     * @return array{id: int, taxonomy: string, isMade: bool}|null The attribute, or null when the store has none.
     */
    private function find(string $slug, string $name): ?array {

        $byLabel = null;

        foreach (wc_get_attribute_taxonomies() as $attribute) {
            if ((string) $attribute->attribute_type !== self::PLAIN_TYPE) {
                continue;
            }

            if ((string) $attribute->attribute_name === $slug) {
                return $this->found((int) $attribute->attribute_id, (string) $attribute->attribute_name);
            }

            if ($byLabel === null && strcasecmp(trim((string) $attribute->attribute_label), $name) === 0) {
                $byLabel = $this->found((int) $attribute->attribute_id, (string) $attribute->attribute_name);
            }
        }

        return $byLabel;
    }

    /**
     * Whether the store has an attribute of any type with this slug.
     *
     * @param string $slug The filter's slug.
     *
     * @return bool True when it has.
     */
    private function isSlugTaken(string $slug): bool {

        foreach (wc_get_attribute_taxonomies() as $attribute) {
            if ((string) $attribute->attribute_name === $slug) {
                return true;
            }
        }

        return false;
    }

    /**
     * Makes the attribute, as a select attribute with no archive page.
     *
     * @param string $slug The filter's slug.
     * @param string $name The filter's name.
     *
     * @return array{id: int, taxonomy: string, isMade: bool}|null The attribute, or null when WooCommerce refused it.
     */
    private function create(string $slug, string $name): ?array {

        $id = wc_create_attribute([
            'name'         => $name,
            'slug'         => $slug,
            'type'         => 'select',
            'order_by'     => 'menu_order',
            'has_archives' => false,
        ]);

        if ($id instanceof WP_Error) {
            PluginLog::write('warning', sprintf('Attribute "%s" could not be made a global attribute and stays on products as text: %s', $slug, $id->get_error_message()));

            return null;
        }

        $this->made->record((int) $id);

        return $this->found((int) $id, $slug);
    }

    /**
     * The attribute id, the taxonomy its slug names, and whether the plugin made it.
     *
     * @param int $id The attribute id.
     * @param string $slug The attribute's slug.
     *
     * @return array{id: int, taxonomy: string, isMade: bool} The attribute.
     */
    private function found(int $id, string $slug): array {

        return ['id' => $id, 'taxonomy' => wc_attribute_taxonomy_name($slug), 'isMade' => $this->made->has($id)];
    }

    /**
     * Registers the taxonomy for this request when WooCommerce has not yet, as WooCommerce does on `init`.
     *
     * @param array{id: int, taxonomy: string, isMade: bool} $resolved The attribute.
     * @param string $name The attribute's name.
     *
     * @return void
     */
    private function ensureRegistered(array $resolved, string $name): void {

        global $wc_product_attributes;

        if (taxonomy_exists($resolved['taxonomy'])) {
            return;
        }

        register_taxonomy($resolved['taxonomy'], ['product'], [
            'hierarchical' => false,
            'show_ui'      => false,
            'query_var'    => true,
            'rewrite'      => false,
            'labels'       => ['name' => $name],
        ]);

        foreach (wc_get_attribute_taxonomies() as $attribute) {
            if ((int) $attribute->attribute_id === $resolved['id']) {
                // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound, WordPress.WP.GlobalVariablesOverride.Prohibited -- WooCommerce's own attribute registry, refreshed for the taxonomy just registered.
                $wc_product_attributes[$resolved['taxonomy']] = $attribute;

                return;
            }
        }
    }
}
