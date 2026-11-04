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

namespace Fflmonkey\Feed\Sync\InitialSync;

use Throwable;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\ProductMapper;
use Fflmonkey\Feed\Catalog\ProductWriter;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;

/**
 * Writes one page of catalog payloads through the slow lane, one product at a time.
 */
final class PageWriter {

    /**
     * @readonly
     *
     * @var ProductMapper
     */
    private $mapper;

    /**
     * @readonly
     *
     * @var ProductWriter
     */
    private $writer;

    /**
     * Pairs the mapper with the writer.
     *
     * @param ProductMapper $mapper Payload to product description.
     * @param ProductWriter $writer Product description to WooCommerce.
     */
    public function __construct(ProductMapper $mapper, ProductWriter $writer) {

        $this->mapper = $mapper;
        $this->writer = $writer;
    }

    /**
     * Writes every product on the page. A bad row is logged and skipped, never the page.
     *
     * @param list<array<string, mixed>> $products The page's payloads.
     * @param string|null $snapshot The walk's snapshot cursor, stamped on every product.
     *
     * @return int How many products were written.
     */
    public function write(array $products, ?string $snapshot): int {

        $written = 0;

        $this->writer->primeImageLookups($products);

        try {
            foreach ($products as $payload) {
                if ($this->writeOne($payload, $snapshot)) {
                    $written++;
                }
            }
        } finally {
            $this->writer->forgetImageLookups();
        }

        return $written;
    }

    /**
     * The canonical ids a page carries, in payload order.
     *
     * @param list<array<string, mixed>> $products The page's payloads.
     *
     * @return list<int> The ids that are well formed.
     */
    public function canonicalIdsIn(array $products): array {

        $ids = [];

        foreach ($products as $payload) {
            $id = $payload['product_id'] ?? null;

            if (is_int($id) || (is_string($id) && ctype_digit($id))) {
                $ids[] = (int) $id;
            }
        }

        return $ids;
    }

    /**
     * Writes one product, logging an unmappable payload as a warning and any other failure as an error.
     *
     * @param array<string, mixed> $payload The product's payload.
     * @param string|null $snapshot The walk's snapshot cursor.
     *
     * @return bool Whether the product was written.
     */
    private function writeOne(array $payload, ?string $snapshot): bool {

        try {
            $this->writer->write($this->mapper->map($payload), $snapshot);

            return true;
        } catch (InvalidPayloadException $exception) {
            PluginLog::write('warning', sprintf(
                'Skipped product %s during the walk: %s',
                $payload['product_id'] ?? '?',
                $exception->getMessage()
            ));
        } catch (Throwable $exception) {
            PluginLog::write('error', sprintf(
                'Failed to write product %s during the walk: %s',
                $payload['product_id'] ?? '?',
                $exception->getMessage()
            ));
        }

        return false;
    }
}
