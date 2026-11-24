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

namespace Fflmonkey\Feed\Catalog\FastLane;

use RuntimeException;
use Fflmonkey\Feed\Catalog\Visibility\VisibilityRows;

/**
 * Adds and removes a batch's hidden marks inside the batch's transaction, one statement each way.
 */
final class HiddenMarkWriter {

    /**
     * @readonly
     *
     * @var VisibilityRows
     */
    private $rows;

    /**
     * Takes the statements.
     *
     * @param VisibilityRows|null $rows The statements, or the default ones.
     */
    public function __construct(?VisibilityRows $rows = null) {

        $this->rows = $rows ?? new VisibilityRows();
    }

    /**
     * Marks the drafts the stop holds back, and unmarks the products the event hides or puts on sale.
     *
     * @param list<PendingWrite> $pending The batch.
     *
     * @return void
     *
     * @throws RuntimeException When the database refuses.
     */
    public function write(array $pending): void {

        $marks   = [];
        $unmarks = [];

        foreach ($pending as $write) {
            if ($write->addsHiddenMark()) {
                $marks[] = $write->postId();
            }

            if ($write->dropsHiddenMark()) {
                $unmarks[] = $write->postId();
            }
        }

        $this->rows->dropMarks($unmarks);
        $this->rows->addMarks($marks, gmdate('c'));
    }
}
