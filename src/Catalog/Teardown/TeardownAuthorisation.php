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

use Fflmonkey\Feed\Support\LicenseState;

/**
 * What lets a batch run: a canceled licence, or a run the merchant asked for.
 */
final class TeardownAuthorisation {

    /** Set while a run the merchant asked for is in progress. It outlives a disconnect, so the run does not answer to the licence state. */
    public const OPTION_REQUESTED = 'fflmonkey_feed_teardown_requested';

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $state;

    /**
     * Reads the licence state.
     *
     * @param LicenseState $state The store's last-known licence entitlement.
     */
    public function __construct(LicenseState $state) {

        $this->state = $state;
    }

    /**
     * Whether the licence is canceled.
     *
     * @return bool True when it is.
     */
    public function isLicenceCanceled(): bool {

        return $this->state->isCanceled();
    }

    /**
     * Whether the merchant asked for the run in progress.
     *
     * @return bool True when they did.
     */
    public function isRequested(): bool {

        return (bool) get_option(self::OPTION_REQUESTED, false);
    }

    /**
     * Whether a batch may run now: the merchant asked for it, or the licence is canceled.
     *
     * @return bool True when it may.
     */
    public function allowsBatch(): bool {

        return $this->isRequested() || $this->state->isCanceled();
    }

    /**
     * Records that the merchant asked for the run.
     *
     * @return void
     */
    public function recordRequest(): void {

        update_option(self::OPTION_REQUESTED, true, false);
    }

    /**
     * Forgets the request once the run is over.
     *
     * @return void
     */
    public function clearRequest(): void {

        delete_option(self::OPTION_REQUESTED);
    }
}
