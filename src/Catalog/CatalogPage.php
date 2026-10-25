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

namespace Fflmonkey\Feed\Catalog;

/**
 * One page of `GET /license/{id}/catalog?cursor=`: its products, the next cursor, the approximate total and the snapshot cursor.
 */
final class CatalogPage {

    /**
     * @var list<array<string, mixed>>
     *
     * @readonly
     */
    public $products;

    /**
     * @readonly
     *
     * @var int|null
     */
    public $nextCursor;

    /**
     * @readonly
     *
     * @var bool
     */
    public $hasMore;

    /**
     * The catalog size as the backend counts it on this page; approximate, and shifts mid-walk.
     *
     * @readonly
     *
     * @var int
     */
    public $total;

    /**
     * The outbox id the whole page reflects, not a per-row value.
     *
     * @readonly
     *
     * @var string|null
     */
    public $snapshotCursor;

    /**
     * @param list<array<string,mixed>> $products The product entries.
     * @param int|null $nextCursor The cursor for the next page, or null on the last.
     * @param bool $hasMore Whether another page follows.
     * @param int $total The approximate catalog size.
     * @param string|null $snapshotCursor The outbox id the page reflects, or null when the backend sent none.
     */
    public function __construct(array $products, ?int $nextCursor, bool $hasMore, int $total, ?string $snapshotCursor) {

        $this->products       = $products;
        $this->nextCursor     = $nextCursor;
        $this->hasMore        = $hasMore;
        $this->total          = $total;
        $this->snapshotCursor = $snapshotCursor;
    }

    /**
     * The page in the endpoint's decoded body; entries that are not objects are dropped.
     *
     * @param array<string,mixed> $decoded The decoded body.
     *
     * @return self The page.
     */
    public static function fromResponse(array $decoded): self {

        $nextCursor     = $decoded['next_cursor'] ?? null;
        $snapshotCursor = $decoded['snapshot_cursor'] ?? null;

        return new self(
            self::productsIn($decoded),
            is_numeric($nextCursor) ? (int) $nextCursor : null,
            (bool) ($decoded['has_more'] ?? false),
            (int) ($decoded['total'] ?? 0),
            $snapshotCursor !== null && is_numeric($snapshotCursor) ? (string) $snapshotCursor : null
        );
    }

    /**
     * How many products the page holds.
     *
     * @return int The product count.
     */
    public function count(): int {

        return count($this->products);
    }

    /**
     * The product entries of a decoded body that are objects.
     *
     * @param array<string,mixed> $decoded The decoded body.
     *
     * @return list<array<string,mixed>> The entries, in order.
     */
    private static function productsIn(array $decoded): array {

        $products = [];

        foreach ((array) ($decoded['products'] ?? []) as $product) {
            if (is_array($product)) {
                $products[] = $product;
            }
        }

        return $products;
    }
}
