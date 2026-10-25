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

use Fflmonkey\Feed\Catalog\FastLaneResult;
use Fflmonkey\Feed\Catalog\FastLaneWriter;

/**
 * The fast lane: every usable projection goes to FastLaneWriter in one call, with no fetch.
 */
final class FastLaneRoute {

    /**
     * @readonly
     *
     * @var FastLaneWriter
     */
    private $writer;

    /**
     * @readonly
     *
     * @var RowParser
     */
    private $rowParser;

    /**
     * Pairs the parser with the writer.
     *
     * @param FastLaneWriter $writer Writes projections straight into the tables.
     * @param RowParser $rowParser Parses the event's inline rows.
     */
    public function __construct(FastLaneWriter $writer, RowParser $rowParser) {

        $this->writer    = $writer;
        $this->rowParser = $rowParser;
    }

    /**
     * Applies the rows. A database failure propagates, so the event is retried rather than recorded.
     *
     * @param list<array<string,mixed>> $rows The event's `products[]` entries.
     * @param string $cursor The event's outbox cursor.
     *
     * @return FastLaneResult What happened to each product.
     */
    public function apply(array $rows, string $cursor): FastLaneResult {

        $result      = new FastLaneResult();
        $projections = $this->rowParser->parseAll($rows, $result);

        $result->merge($this->writer->write($projections, $cursor));

        return $result;
    }
}
