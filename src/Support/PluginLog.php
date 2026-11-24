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

use Fflmonkey\Feed\Health\RecentProblems;

/**
 * The plugin's lines in WooCommerce's log, under its own source; every warning and error line starts with its reference,
 * and is kept scrubbed among the recent problems.
 */
final class PluginLog {

    public const SOURCE = 'fflmonkey-feed';

    /** The levels whose lines always carry a reference. */
    private const REFERENCED_LEVELS = ['warning', 'error'];

    /**
     * Writes one line, when WooCommerce's logger is there, and keeps a warning or an error among the recent problems.
     *
     * @param string $level `info`, `warning` or `error`.
     * @param string $message The line.
     * @param string $reference The reference to write it under: the backend's, or one already shown; '' for a new one on a warning or an error.
     *
     * @return string The reference the line was written under, or '' for an info line given none.
     */
    public static function write(string $level, string $message, string $reference = ''): string {

        if ($reference === '' && in_array($level, self::REFERENCED_LEVELS, true)) {
            $reference = ErrorReference::generate();
        }

        $line = $reference === '' ? $message : ErrorReference::logLine($reference, $message);

        if (function_exists('wc_get_logger')) {
            wc_get_logger()->log($level, $line, ['source' => self::SOURCE]);
        }

        RecentProblems::remember($level, $reference, $message, time());

        return $reference;
    }
}
