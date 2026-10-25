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

namespace Fflmonkey\Feed\Admin\Views;

use Fflmonkey\Feed\Admin\Orders\Sourcing\AnswerWords;

/**
 * "How it ships", closed until asked: one row per box with who sends it where, what it holds, its charges and its shipping.
 */
final class SourcingShipsViews {

    /**
     * The details.
     *
     * @param array{count: int, shipping: string, unknown: int, rows: list<array<string,mixed>>} $ships The ships rows.
     *
     * @return void
     */
    public static function ships(array $ships): void {

        ?>
        <details class="ships" data-fflmonkey-sourcing-ships>
            <summary><?php echo esc_html(AnswerWords::shipsSummary($ships)); ?></summary>
            <table><tbody>
                <?php foreach ($ships['rows'] as $row) : ?>
                    <?php self::row($row); ?>
                <?php endforeach; ?>
            </tbody></table>
            <p class="muted small"><?php echo esc_html__('Each distributor\'s published shipping terms. What your store sends on is our estimate. Prices and stock as the distributors report them now.', 'fflmonkey-data-feed-for-woocommerce'); ?></p>
        </details>
        <?php
    }

    /**
     * One box.
     *
     * @param array<string,mixed> $row The box.
     *
     * @return void
     */
    private static function row(array $row): void {

        ?>
        <tr>
            <td><?php if ($row['is_store']) : ?><?php SourcingMarkViews::storeMark(); ?><?php else : ?><?php SourcingMarkViews::logo($row['logo'], $row['name'], 'sm'); ?><?php endif; ?></td>
            <td><div class="strong"><?php echo esc_html(AnswerWords::shipsWho($row)); ?></div><div class="muted small"><?php echo esc_html(AnswerWords::items($row['items'])); ?></div></td>
            <td class="muted"><?php echo esc_html(implode(', ', $row['charges'])); ?></td>
            <td class="num"><?php echo esc_html(AnswerWords::shipsAmount($row)); ?></td>
        </tr>
        <?php
    }
}
