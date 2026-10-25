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

/**
 * Reads the flat `slug => value` attribute map out of a catalog payload as WooCommerce custom attributes.
 */
final class PayloadAttributes {

    /** Attribute keys that never become storefront filters. */
    private const NON_FACET_ATTRIBUTES = ['resume'];

    /**
     * One custom attribute per usable slug, in payload order, each with a single option.
     *
     * @param mixed $attributes The raw `attributes` value.
     *
     * @return list<array{name:string,slug:string,options:list<string>}> The attributes.
     */
    public function read($attributes): array {

        if (!is_array($attributes)) {
            return [];
        }

        $mapped = [];

        foreach ($attributes as $slug => $value) {
            $facetSlug  = $this->facetSlug($slug);
            $facetValue = $this->facetValue($value);

            if ($facetSlug === null || $facetValue === null) {
                continue;
            }

            $mapped[] = [
                'name'    => $this->labelFor($facetSlug),
                'slug'    => $facetSlug,
                'options' => [$facetValue],
            ];
        }

        return $mapped;
    }

    /**
     * The trimmed slug, or null when it is not a non-blank string or is a non-facet key.
     *
     * @param mixed $slug The raw attribute key.
     *
     * @return string|null The slug, or null to skip the attribute.
     */
    private function facetSlug($slug): ?string {

        if (!is_string($slug) || trim($slug) === '') {
            return null;
        }

        $slug = trim($slug);

        if (in_array(strtolower($slug), self::NON_FACET_ATTRIBUTES, true)) {
            return null;
        }

        return $slug;
    }

    /**
     * The value as a non-blank string, booleans as Yes or No, or null for a nested, null or blank value.
     *
     * @param mixed $value The raw attribute value.
     *
     * @return string|null The option text, or null to skip the attribute.
     */
    private function facetValue($value): ?string {

        if (is_array($value) || is_object($value) || $value === null) {
            return null;
        }

        if (is_bool($value)) {
            $value = $value ? 'Yes' : 'No';
        }

        $value = trim((string) $value);

        return $value !== '' ? $value : null;
    }

    /**
     * "barrel-length" to "Barrel Length", unicode-safe.
     *
     * @param string $slug The attribute slug.
     *
     * @return string The display label.
     */
    private function labelFor(string $slug): string {

        $words = preg_replace('/[_\-]+/u', ' ', $slug) ?? $slug;
        $words = trim(preg_replace('/\s+/u', ' ', $words) ?? $words);

        if ($words === '') {
            return $slug;
        }

        if (function_exists('mb_convert_case')) {
            return mb_convert_case($words, MB_CASE_TITLE, 'UTF-8');
        }

        return ucwords($words);
    }
}
