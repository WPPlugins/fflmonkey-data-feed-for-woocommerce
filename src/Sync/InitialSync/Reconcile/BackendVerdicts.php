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

use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * What the backend says about the store's own canonical ids: visible, invisible, or not returned at all.
 */
final class BackendVerdicts {

    /** The `?ids=` contract's cap per request. */
    private const BATCH = 500;

    /**
     * @readonly
     *
     * @var BackendClient
     */
    private $client;

    /**
     * Pairs the verdicts with the client that asks.
     *
     * @param BackendClient $client Answers `?ids=`.
     */
    public function __construct(BackendClient $client) {

        $this->client = $client;
    }

    /**
     * Asks about every id in contract-sized batches. One failed batch aborts the whole run, so no partial answer is trusted.
     *
     * @param list<int> $ids The store's canonical ids.
     *
     * @return array<int,bool> Canonical id to visible; an id the backend did not return is absent.
     *
     * @throws BackendException When a batch fails.
     */
    public function collect(array $ids): array {

        $verdicts = [];

        foreach (array_chunk($ids, self::BATCH) as $chunk) {
            foreach ($this->client->fetchProductsByIds($chunk) as $row) {
                $canonicalId = (int) ($row['product_id'] ?? 0);

                if ($canonicalId <= 0) {
                    continue;
                }

                // Absent is visible: the reading ProductMapper and PriceProjection make, and it has to stay the same one.
                $verdicts[$canonicalId] = !array_key_exists('is_visible', $row)
                    || $row['is_visible'] !== false;
            }
        }

        return $verdicts;
    }

    /**
     * The ids the backend returned invisible or did not return at all.
     *
     * @param list<int> $ids The store's canonical ids.
     * @param array<int,bool> $verdicts What the backend said, from collect().
     *
     * @return list<int>
     */
    public static function departures(array $ids, array $verdicts): array {

        $departed = [];

        foreach ($ids as $id) {
            if (!array_key_exists($id, $verdicts) || $verdicts[$id] === false) {
                $departed[] = $id;
            }
        }

        return $departed;
    }
}
