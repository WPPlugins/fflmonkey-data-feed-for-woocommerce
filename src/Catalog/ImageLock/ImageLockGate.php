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

namespace Fflmonkey\Feed\Catalog\ImageLock;

use Fflmonkey\Feed\Support\LicenseState;

/**
 * Holds a product's photographs while a restore is due, and remembers the product to fetch them once it is done.
 */
final class ImageLockGate {

    public const OPTION_DEFERRED = 'fflmonkey_feed_image_lock_deferred';

    private const MOST_DEFERRED = 20000;

    /**
     * Whether a product's photographs must wait for the restore, remembering the product when they must.
     *
     * @param int $canonicalId The product's catalog id.
     *
     * @return bool True when they wait.
     */
    public function defers(int $canonicalId): bool {

        if (!(new LockPlan())->isRestorePending((new LockState())->current(), (new LicenseState())->isStopped())) {
            return false;
        }

        $deferred = get_option(self::OPTION_DEFERRED, []);
        $deferred = is_array($deferred) ? $deferred : [];

        if (!isset($deferred[$canonicalId]) && count($deferred) < self::MOST_DEFERRED) {
            $deferred[$canonicalId] = true;
            update_option(self::OPTION_DEFERRED, $deferred, false);
        }

        return true;
    }

    /**
     * The products whose photographs waited, forgotten as they are handed over.
     *
     * @return list<int> Their catalog ids.
     */
    public function takeDeferred(): array {

        $deferred = get_option(self::OPTION_DEFERRED, []);
        delete_option(self::OPTION_DEFERRED);

        return is_array($deferred) ? array_values(array_map('intval', array_keys($deferred))) : [];
    }
}
