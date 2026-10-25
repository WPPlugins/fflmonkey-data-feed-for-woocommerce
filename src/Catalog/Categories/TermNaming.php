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

namespace Fflmonkey\Feed\Catalog\Categories;

use Fflmonkey\Feed\Catalog\CategoryNameResolver;

/**
 * The name and the WordPress slug a term of our tree is created with.
 */
final class TermNaming {

    /**
     * @readonly
     *
     * @var CategoryNameResolver|null
     */
    private $names;

    /**
     * Wires the tree the names come from.
     *
     * @param CategoryNameResolver|null $names Our category tree as this store last saw it; null titleizes the slug.
     */
    public function __construct(?CategoryNameResolver $names) {

        $this->names = $names;
    }

    /**
     * The display name: the tree's, else the last dot segment titleized.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     *
     * @return string A name for the term.
     */
    public function displayName(string $canonicalSlug): string {

        $resolved = $this->names !== null ? $this->names->nameFor($canonicalSlug) : null;

        if (is_string($resolved) && trim($resolved) !== '') {
            return trim($resolved);
        }

        return $this->titleizedLeaf($canonicalSlug);
    }

    /**
     * The WordPress slug: the whole canonical slug with dots flattened to hyphens, so namespaces stay distinct.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     *
     * @return string The slug to create the term with.
     */
    public function wordpressSlug(string $canonicalSlug): string {

        return sanitize_title(str_replace('.', '-', $canonicalSlug));
    }

    /**
     * Titleizes the last dot segment; the whole slug when that leaves nothing.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     *
     * @return string The fallback name.
     */
    private function titleizedLeaf(string $canonicalSlug): string {

        $segments = explode('.', $canonicalSlug);
        $leaf     = (string) end($segments);
        $words    = trim((string) preg_replace('/[_\-]+/u', ' ', $leaf));

        return $words === '' ? $canonicalSlug : ucwords($words);
    }
}
