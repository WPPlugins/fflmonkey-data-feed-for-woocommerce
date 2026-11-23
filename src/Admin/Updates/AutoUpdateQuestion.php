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
 * Whether to ask the merchant to keep the plugin up to date automatically.
 */
final class AutoUpdateQuestion {

    /** Show the ticked box. */
    public const ASK = 'ask';

    /** Record the plugin as already updating itself, and ask nothing. */
    public const ALREADY_ON = 'already_on';

    /** Ask nothing, and record nothing. */
    public const SKIP = 'skip';

    /**
     * What to do about the question.
     *
     * @param bool $hasAnswered Whether the merchant has answered it before.
     * @param bool $isOn Whether WordPress's automatic updates list holds the plugin.
     * @param bool $canUpdatePlugins Whether the user may update plugins.
     * @param bool $isAllowed Whether WordPress lets the plugin update itself on this website.
     *
     * @return string One of ASK, ALREADY_ON or SKIP.
     */
    public static function decide(bool $hasAnswered, bool $isOn, bool $canUpdatePlugins, bool $isAllowed): string {

        if ($hasAnswered) {
            return self::SKIP;
        }

        if ($isOn) {
            return self::ALREADY_ON;
        }

        if (!$canUpdatePlugins || !$isAllowed) {
            return self::SKIP;
        }

        return self::ASK;
    }
}
