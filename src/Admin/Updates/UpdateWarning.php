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
 * Whether the out-of-date dialog opens, and what it says.
 */
final class UpdateWarning {

    /** A day, in seconds. */
    public const DAY = 86400;

    /** How long a release has been seen before the dialog opens. */
    public const WAIT = self::DAY;

    /** This website has seen the release for one whole day. */
    public const ONE_DAY = 'one_day';

    /** This website has seen the release for two whole days or more. */
    public const SEVERAL_DAYS = 'several_days';

    /**
     * The dialog for these facts, or none.
     *
     * @param array{can_update_plugins: bool, is_question_due: bool, installed: string, offered: string, sighting: array{version: string, first_seen: int}, later_until: int, is_automatic: bool} $facts What WordPress and the plugin know.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return array{installed: string, offered: string, is_automatic: bool, days: int, age: string}|array{} The dialog's facts, or none.
     */
    public static function decide(array $facts, int $now): array {

        if (!$facts['can_update_plugins'] || $facts['is_question_due']) {
            return [];
        }

        if ($facts['offered'] === '' || version_compare($facts['offered'], $facts['installed'], '<=')) {
            return [];
        }

        $sighting = $facts['sighting'];

        if ($sighting['version'] !== $facts['offered'] || $now - $sighting['first_seen'] < self::WAIT) {
            return [];
        }

        if ($facts['later_until'] > $now) {
            return [];
        }

        $days = intdiv($now - $sighting['first_seen'], self::DAY);

        return [
            'installed'    => $facts['installed'],
            'offered'      => $facts['offered'],
            'is_automatic' => $facts['is_automatic'],
            'days'         => $days,
            'age'          => self::age($days),
        ];
    }

    /**
     * How long the release has been available to this website, as the dialog words it.
     *
     * @param int $days Whole days since the website first saw it.
     *
     * @return string ONE_DAY for one day, SEVERAL_DAYS for more.
     */
    public static function age(int $days): string {

        return $days <= 1 ? self::ONE_DAY : self::SEVERAL_DAYS;
    }
}
