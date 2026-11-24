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

namespace Fflmonkey\Feed\Catalog\Visibility;

use Fflmonkey\Feed\Support\LicenseState;

/**
 * The post meta on a product that is a draft only because the licence stopped: what the restore publishes again.
 */
final class HiddenMark {

    /** Its value is when the product was hidden, in UTC. */
    public const META = '_fflmonkey_hidden_by_stop';

    /**
     * Takes the mark off a product a full write has just set the status of, so the restore leaves it as written. While the licence is stopped the mark stays.
     *
     * @param int $postId The product's post id.
     *
     * @return void
     */
    public static function releaseAfterWrite(int $postId): void {

        if ($postId <= 0 || (new LicenseState())->isStopped()) {
            return;
        }

        delete_post_meta($postId, self::META);
    }
}
