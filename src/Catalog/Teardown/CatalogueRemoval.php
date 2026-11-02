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

namespace Fflmonkey\Feed\Catalog\Teardown;

/**
 * Remembers that the merchant asked for the synced catalogue to be removed, until an import starts again. While it is set, no write puts a product on sale.
 */
final class CatalogueRemoval {

    public const OPTION = 'fflmonkey_feed_catalogue_removed';

    /**
     * Whether the merchant's removal still stands.
     *
     * @return bool True until an import starts again.
     */
    public function isMarked(): bool {

        return (bool) get_option(self::OPTION, false);
    }

    /**
     * Records the merchant's removal.
     *
     * @return void
     */
    public function mark(): void {

        update_option(self::OPTION, true, false);
    }

    /**
     * Forgets the removal, when an import starts again.
     *
     * @return void
     */
    public function clear(): void {

        delete_option(self::OPTION);
    }
}
