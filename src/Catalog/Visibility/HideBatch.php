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
 * Hides one chunk of published products the plugin owns in one transaction: each is marked, then drafted. No save hook fires.
 */
final class HideBatch {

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
     * @param PluginProducts $products The plugin's published products.
     * @param VisibilityRows $rows The statements.
     */
    public function __construct(PluginProducts $products, VisibilityRows $rows) {

        $this->products = $products;
        $this->rows     = $rows;
    }

    /**
     * Hides the next chunk.
     *
     * @param int $limit Products per chunk.
     * @param string $hiddenAt When, in UTC, recorded on each mark.
     *
     * @return array{listed:int,hidden:list<int>} How many were listed, and the posts this chunk drafted.
     *
     * @throws Throwable When the database refuses, after rolling the chunk back.
     */
    public function hide(int $limit, string $hiddenAt): array {

        $listed = $this->products->published($limit);

        if ($listed === []) {
            return ['listed' => 0, 'hidden' => []];
        }

        $hidden = Transaction::run(function () use ($listed, $hiddenAt): array {

            $locked = $this->rows->lockPublished($listed);

            $this->rows->addMarks(array_values(array_diff($locked, $this->rows->markedAmong($locked))), $hiddenAt);
            $this->rows->moveStatus($locked, 'publish', 'draft');

            return $locked;
        });

        return ['listed' => count($listed), 'hidden' => $hidden];
    }
}
