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

namespace Fflmonkey\Feed\Admin\Connection;

/**
 * What a connection action answers: a notice, how to style it, and whether the action took effect.
 */
final class ActionOutcome {

    /**
     * The action ran.
     *
     * @param string $notice What to tell the merchant.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    public static function applied(string $notice): array {

        return ['notice' => $notice, 'kind' => 'info', 'applied' => true];
    }

    /**
     * The action was refused or went wrong.
     *
     * @param string $notice What to tell the merchant.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    public static function failed(string $notice): array {

        return ['notice' => $notice, 'kind' => 'error', 'applied' => false];
    }

    /**
     * Nothing was wrong, and nothing happened either.
     *
     * @param string $notice What to tell the merchant.
     *
     * @return array{notice: string, kind: string, applied: bool}
     */
    public static function declined(string $notice): array {

        return ['notice' => $notice, 'kind' => 'warning', 'applied' => false];
    }
}
