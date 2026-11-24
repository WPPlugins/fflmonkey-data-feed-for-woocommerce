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

namespace Fflmonkey\Feed\Http\Visibility;

/**
 * The newest licence status a signed call applied, so an older call cannot undo it.
 */
final class LastCall {

    /** `{at, status}`: the call's signed timestamp and the licence status it carried. */
    public const OPTION = 'fflmonkey_feed_catalog_visibility_call';

    /**
     * The newest call applied.
     *
     * @return array{at:int,status:string}|null The call, or null before the first.
     */
    public function current(): ?array {

        wp_cache_delete(self::OPTION, 'options');

        $last = get_option(self::OPTION, null);

        if (!is_array($last) || !isset($last['at'], $last['status'])) {
            return null;
        }

        return ['at' => (int) $last['at'], 'status' => (string) $last['status']];
    }

    /**
     * Records a call once it is applied, unless a newer one is recorded.
     *
     * @param int $timestamp The call's signed timestamp.
     * @param string $status The licence status it carried.
     *
     * @return void
     */
    public function record(int $timestamp, string $status): void {

        $last = $this->current();

        if ($last !== null && $last['at'] > $timestamp) {
            return;
        }

        update_option(self::OPTION, ['at' => $timestamp, 'status' => $status], false);
    }

    /**
     * Whether a call is older than the newest applied and says something else. Pure.
     *
     * @param int $timestamp The call's signed timestamp.
     * @param string $status The licence status it carries.
     * @param array{at:int,status:string}|null $last The newest call applied, or null.
     *
     * @return bool True when it must not be applied.
     */
    public static function isOverridden(int $timestamp, string $status, ?array $last): bool {

        return $last !== null && $timestamp < $last['at'] && $status !== $last['status'];
    }
}
