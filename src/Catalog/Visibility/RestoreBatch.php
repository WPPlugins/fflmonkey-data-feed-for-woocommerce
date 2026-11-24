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

use Throwable;
use Fflmonkey\Feed\Support\Transaction;

/**
 * Restores one chunk of marked products in one transaction: the drafts still marked go back on sale, and every mark in the chunk goes.
 */
final class RestoreBatch {

    /**
     * @readonly
     *
     * @var PluginProducts
     */
    private $products;

    /**
     * @readonly
     *
     * @var VisibilityRows
     */
    private $rows;

    /**
     * Wires the read and the writes.
     *
     * @param PluginProducts $products The marked products.
     * @param VisibilityRows $rows The statements.
     */
    public function __construct(PluginProducts $products, VisibilityRows $rows) {

        $this->products = $products;
        $this->rows     = $rows;
    }

    /**
     * Restores the next chunk.
     *
     * @param int $limit Products per chunk.
     * @param bool $isPublishing Whether the drafts go back on sale, or only lose their marks.
     *
     * @return array{listed:list<int>,published:list<int>} The posts the chunk listed, and the ones it put back on sale.
     *
     * @throws Throwable When the database refuses, after rolling the chunk back.
     */
    public function restore(int $limit, bool $isPublishing): array {

        $listed = $this->products->marked($limit);

        if ($listed === []) {
            return ['listed' => [], 'published' => []];
        }

        $published = Transaction::run(function () use ($listed, $isPublishing): array {

            $drafts = $isPublishing ? $this->rows->lockMarkedDrafts($listed) : [];

            $this->rows->moveStatus($drafts, 'draft', 'publish');
            $this->rows->dropMarks($listed);

            return $drafts;
        });

        return ['listed' => $listed, 'published' => $published];
    }
}
