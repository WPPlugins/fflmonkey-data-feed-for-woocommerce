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

/**
 * The global attributes the plugin made, kept in an option, as opposed to the store's own.
 */
final class MadeAttributes {

    public const OPTION = 'fflmonkey_feed_made_attributes';

    /**
     * Records an attribute the plugin made.
     *
     * @param int $id The attribute id.
     *
     * @return void
     */
    public function record(int $id): void {

        $ids = $this->ids();

        if (in_array($id, $ids, true)) {
            return;
        }

        $ids[] = $id;

        update_option(self::OPTION, $ids, false);
    }

    /**
     * Whether the plugin made an attribute.
     *
     * @param int $id The attribute id.
     *
     * @return bool True when it did.
     */
    public function has(int $id): bool {

        return in_array($id, $this->ids(), true);
    }

    /**
     * The ids recorded, read past the request's option cache.
     *
     * @return list<int> The attribute ids.
     */
    private function ids(): array {

        wp_cache_delete(self::OPTION, 'options');

        $missing = wp_cache_get('notoptions', 'options');

        if (is_array($missing) && isset($missing[self::OPTION])) {
            unset($missing[self::OPTION]);
            wp_cache_set('notoptions', $missing, 'options');
        }

        $stored = get_option(self::OPTION, []);

        return is_array($stored) ? array_values(array_map('intval', $stored)) : [];
    }
}
