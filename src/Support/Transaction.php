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

namespace Fflmonkey\Feed\Support;

use Throwable;

// Transaction control statements on $wpdb's own connection; nothing here carries a value.
// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB

/**
 * Runs a unit of work atomically: a transaction when none is open, a savepoint inside one that is.
 */
final class Transaction {

    /**
     * How deep the nesting is; savepoint names must differ while nested.
     *
     * @var int
     */
    private static $depth = 0;

    /**
     * Runs the work; its writes land completely or not at all.
     *
     * @template T
     *
     * @param callable():T $work The unit of work.
     *
     * @return T What the work returned.
     *
     * @throws Throwable Whatever the work threw, after rolling its writes back.
     */
    public static function run(callable $work) {

        global $wpdb;

        $nested    = self::alreadyInTransaction();
        $savepoint = 'ffl_fast_lane_' . (++self::$depth);

        $wpdb->query($nested ? "SAVEPOINT {$savepoint}" : 'START TRANSACTION');

        try {
            $result = $work();
        } catch (Throwable $exception) {
            $wpdb->query($nested ? "ROLLBACK TO SAVEPOINT {$savepoint}" : 'ROLLBACK');
            --self::$depth;

            throw $exception;
        }

        $wpdb->query($nested ? "RELEASE SAVEPOINT {$savepoint}" : 'COMMIT');
        --self::$depth;

        return $result;
    }

    /**
     * Whether a transaction is open on the connection: our own nesting, or one `@@autocommit` says someone else opened.
     *
     * @return bool
     */
    private static function alreadyInTransaction(): bool {

        global $wpdb;

        if (self::$depth > 0) {
            return true;
        }

        return (string) $wpdb->get_var('SELECT @@autocommit') === '0';
    }
}
