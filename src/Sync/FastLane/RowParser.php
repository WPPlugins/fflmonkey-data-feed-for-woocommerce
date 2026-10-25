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

namespace Fflmonkey\Feed\Sync\FastLane;

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\FastLaneResult;
use Fflmonkey\Feed\Catalog\PriceProjection;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;

/**
 * Parses the inline `products[]` rows of a price event. An unusable row is counted, logged and skipped, never its event.
 */
final class RowParser {

    /**
     * Parses one row.
     *
     * @param array<string,mixed> $row One `products[]` entry.
     * @param FastLaneResult $result Where an unusable row is counted as malformed.
     *
     * @return PriceProjection|null The projection, or null for a row that is unusable.
     */
    public function parse(array $row, FastLaneResult $result): ?PriceProjection {

        try {
            return PriceProjection::fromRow($row);
        } catch (InvalidPayloadException $exception) {
            $result->malformed[] = is_int($row['product_id'] ?? null) ? $row['product_id'] : 0;
            PluginLog::write('error', sprintf('Unusable projection row skipped: %s', $exception->getMessage()));

            return null;
        }
    }

    /**
     * Parses every row, keeping the usable ones in order.
     *
     * @param list<array<string,mixed>> $rows The event's `products[]` entries.
     * @param FastLaneResult $result Where the unusable rows are counted as malformed.
     *
     * @return list<PriceProjection> The usable projections.
     */
    public function parseAll(array $rows, FastLaneResult $result): array {

        $projections = [];

        foreach ($rows as $row) {
            $projection = $this->parse($row, $result);

            if ($projection !== null) {
                $projections[] = $projection;
            }
        }

        return $projections;
    }
}
