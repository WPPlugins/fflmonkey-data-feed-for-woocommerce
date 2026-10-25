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

namespace Fflmonkey\Feed\Admin\Scheduler;

/**
 * The overdue jobs an earlier request saw, kept in one option so a sighting can be confirmed on a later one.
 */
final class Sightings {

    public const OPTION = 'fflmonkey_feed_scheduler_sightings';

    /**
     * Reads the stored sightings.
     *
     * @return array<string, mixed> What is stored, keyed `heartbeat` and `queue`; empty when nothing is.
     */
    public static function stored(): array {

        $stored = get_option(self::OPTION, []);

        return is_array($stored) ? $stored : [];
    }

    /**
     * One stored sighting, checked for shape.
     *
     * @param mixed $raw The stored value for one runner.
     *
     * @return array{id: string, seen_at: int}|null The sighting, or null when there is none or it is malformed.
     */
    public static function one($raw): ?array {

        if (!is_array($raw) || !is_string($raw['id'] ?? null) || !is_int($raw['seen_at'] ?? null)) {
            return null;
        }

        return ['id' => $raw['id'], 'seen_at' => $raw['seen_at']];
    }

    /**
     * Keeps the current sightings for the next request, writing only when a sighting starts, changes or ends.
     *
     * @param array<string, mixed> $stored What the option held when this request read it.
     * @param array<string, array{id: string, seen_at: int}|null> $current This request's sightings, keyed by runner.
     *
     * @return void
     */
    public static function keep(array $stored, array $current): void {

        $sightings = array_filter($current, static function (?array $sighting): bool {

            return $sighting !== null;
        });

        if ($sightings === []) {
            if ($stored !== []) {
                delete_option(self::OPTION);
            }

            return;
        }

        if ($sightings !== $stored) {
            update_option(self::OPTION, $sightings, true);
        }
    }
}
