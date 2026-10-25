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

/**
 * Logs refusals answered before a request is authenticated, rolled up per code so a stranger cannot grow the log.
 */
final class RefusalLog {

    private const TRANSIENT_PREFIX = 'fflmonkey_feed_refused_';

    /** How long a count is kept between refusals: long enough to outlast quiet spells. */
    private const KEEP_SECONDS = 7 * 86400;

    /**
     * Counts one refusal and writes its line when one is due.
     *
     * @param string $subject What was refused, such as "Inbox delivery".
     * @param int $status The HTTP status answered.
     * @param string $code The error code answered.
     * @param string $message The message answered.
     *
     * @return void
     */
    public static function record(string $subject, int $status, string $code, string $message): void {

        $key     = self::TRANSIENT_PREFIX . $code;
        $outcome = RefusalRollUp::count(get_transient($key), time());

        set_transient($key, $outcome['state'], self::KEEP_SECONDS);

        if ($outcome['report'] === 0) {
            return;
        }

        PluginLog::write('warning', RefusalRollUp::line($subject, $status, $code, $message, $outcome['report'], $outcome['since']));
    }
}
