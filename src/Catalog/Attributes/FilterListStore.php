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
 * The last filter list read from the backend, kept in an option and read once per action.
 */
final class FilterListStore {

    public const OPTION = 'fflmonkey_feed_attribute_filters';

    /** @var FilterList|null */
    private static $memo;

    /**
     * The list kept, or none when the store never read one.
     *
     * @return FilterList The list.
     */
    public function current(): FilterList {

        if (self::$memo === null) {
            self::$memo = $this->read();
        }

        return self::$memo;
    }

    /**
     * The list kept, read again past the request's option cache.
     *
     * @return FilterList The list.
     */
    public function fresh(): FilterList {

        self::$memo = $this->read();

        return self::$memo;
    }

    /**
     * Keeps a list read from the backend.
     *
     * @param FilterList $list The list.
     *
     * @return void
     */
    public function save(FilterList $list): void {

        update_option(self::OPTION, $list->toArray(), false);

        self::$memo = $list;
    }

    /**
     * Forgets the request's copy, so the next read goes to the option.
     *
     * @return void
     */
    public static function flush(): void {

        self::$memo = null;
    }

    /**
     * The option as stored now, whatever this request read of it before.
     *
     * @return FilterList The list.
     */
    private function read(): FilterList {

        wp_cache_delete(self::OPTION, 'options');

        $missing = wp_cache_get('notoptions', 'options');

        if (is_array($missing) && isset($missing[self::OPTION])) {
            unset($missing[self::OPTION]);
            wp_cache_set('notoptions', $missing, 'options');
        }

        return FilterList::fromStored(get_option(self::OPTION, null));
    }
}
