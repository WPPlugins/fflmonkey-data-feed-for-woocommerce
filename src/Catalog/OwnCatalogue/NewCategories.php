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

namespace Fflmonkey\Feed\Catalog\OwnCatalogue;

use RuntimeException;
use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * Makes the categories the merchant asked for on the Categories screen. A category with the same name under the same parent is reused.
 */
final class NewCategories {

    /**
     * Makes each category, parents first.
     *
     * @param list<array{key:string, name:string, parent:?int, parent_key:?string}> $categories The checked list.
     *
     * @throws RuntimeException When WordPress refuses one; the ones before it stay made.
     *
     * @return array<string, int> Each category's term id by its key.
     */
    public function create(array $categories): array {

        $made = [];

        foreach ($categories as $category) {
            $parent = $category['parent_key'] !== null ? $made[$category['parent_key']] : (int) $category['parent'];

            $made[$category['key']] = $this->insert($category['name'], $parent);
        }

        return $made;
    }

    /**
     * One category, or the one already there under that name and parent.
     *
     * @param string $name The name.
     * @param int $parent The parent's term id, 0 for the top level.
     *
     * @throws RuntimeException When WordPress refuses it.
     *
     * @return int The term id.
     */
    private function insert(string $name, int $parent): int {

        $result = wp_insert_term($name, CategorySynchronizer::TAXONOMY, ['parent' => $parent]);

        if (is_wp_error($result) && $result->get_error_code() === 'term_exists') {
            return (int) $result->get_error_data('term_exists');
        }

        if (is_wp_error($result) || !is_array($result)) {
            throw new RuntimeException(esc_html(is_wp_error($result) ? $result->get_error_message() : 'The category could not be made.'));
        }

        return (int) $result['term_id'];
    }
}
