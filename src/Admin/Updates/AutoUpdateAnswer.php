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

namespace Fflmonkey\Feed\Admin\Updates;

/**
 * The merchant's answer to the automatic updates question, and when it was given.
 */
final class AutoUpdateAnswer {

    /** The answer and its time: `answer` and `answered_at`. */
    public const OPTION = 'fflmonkey_feed_auto_updates_answer';

    /** The box was ticked: automatic updates were switched on. */
    public const TURNED_ON = 'turned_on';

    /** The box was unticked: WordPress's setting was left as it was. */
    public const LEFT_OFF = 'left_off';

    /** The plugin already updated itself, so nothing was asked. */
    public const ALREADY_ON = 'already_on';

    /**
     * Whether an answer is on record.
     *
     * @return bool True once the merchant has answered.
     */
    public function hasAnswered(): bool {

        $stored = get_site_option(self::OPTION, []);

        return is_array($stored) && isset($stored['answer']) && is_string($stored['answer']) && $stored['answer'] !== '';
    }

    /**
     * Records an answer with the time it was given.
     *
     * @param string $answer TURNED_ON, LEFT_OFF or ALREADY_ON.
     *
     * @return void
     */
    public function record(string $answer): void {

        update_site_option(self::OPTION, ['answer' => $answer, 'answered_at' => time()]);
    }
}
