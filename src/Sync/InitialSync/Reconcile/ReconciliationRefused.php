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

namespace Fflmonkey\Feed\Sync\InitialSync\Reconcile;

use RuntimeException;
use Fflmonkey\Feed\Sync\InitialSync\ReconciliationResult;

/**
 * A guard refused the pass; carries the result that records which one, and why.
 */
final class ReconciliationRefused extends RuntimeException {

    /**
     * @readonly
     *
     * @var ReconciliationResult
     */
    private $result;

    /**
     * Wraps the refusal.
     *
     * @param ReconciliationResult $result The refused result, with its reason and the numbers it was refused on.
     */
    public function __construct(ReconciliationResult $result) {

        parent::__construct((string) $result->refusal);

        $this->result = $result;
    }

    /**
     * The refused result, as the pass records and reports it.
     *
     * @return ReconciliationResult
     */
    public function result(): ReconciliationResult {

        return $this->result;
    }
}
