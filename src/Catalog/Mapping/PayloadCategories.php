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
 * Reads a product's root-to-leaf category slugs out of a catalog payload.
 */
final class PayloadCategories {

    /**
     * The cumulative dot-namespaced slugs in `category_path`, or `[category]` when the path is absent or unusable.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     *
     * @return list<string> Root first, each element a complete slug; empty when the product is uncategorised.
     */
    public function path(array $payload): array {

        $path = $this->cleanPath($payload['category_path'] ?? null);

        if ($path !== []) {
            return $path;
        }

        return $this->leaf($payload);
    }

    /**
     * The non-blank string slugs of a path, trimmed, in order.
     *
     * @param mixed $path The raw `category_path` value.
     *
     * @return list<string> The usable slugs; empty when there are none.
     */
    private function cleanPath($path): array {

        if (!is_array($path)) {
            return [];
        }

        $clean = [];

        foreach ($path as $slug) {
            if (is_string($slug) && trim($slug) !== '') {
                $clean[] = trim($slug);
            }
        }

        return $clean;
    }

    /**
     * The leaf `category` on its own, or nothing when it is absent or blank.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     *
     * @return list<string> Zero or one slug.
     */
    private function leaf(array $payload): array {

        $leaf = $payload['category'] ?? null;

        return is_string($leaf) && trim($leaf) !== '' ? [trim($leaf)] : [];
    }
}
