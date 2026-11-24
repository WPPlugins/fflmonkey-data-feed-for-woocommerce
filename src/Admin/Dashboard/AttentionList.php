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

namespace Fflmonkey\Feed\Admin\Dashboard;

/**
 * What the owner can fix: the backend's list from the last heartbeat, plus the silence only the store can notice.
 */
final class AttentionList {

    /** A store that has not checked in for this long has stopped running its scheduled tasks. */
    private const SILENT_AFTER = 3 * HOUR_IN_SECONDS;

    /**
     * Reads the list from the last heartbeat's reply.
     *
     * @param mixed $lastHeartbeat The stored heartbeat, or anything else when none was recorded.
     * @param int $now The time, as a Unix timestamp.
     * @param string|null $stop `suspended` or `canceled` while the licence is stopped, else null.
     *
     * @return list<array<string, mixed>> The items, the store's own first.
     */
    public static function fromHeartbeat($lastHeartbeat, int $now, ?string $stop = null): array {

        $actions = is_array($lastHeartbeat) && isset($lastHeartbeat['actions']) && is_array($lastHeartbeat['actions'])
            ? array_values($lastHeartbeat['actions'])
            : [];

        if (self::hasGoneSilent($lastHeartbeat, $now)) {
            array_unshift($actions, [
                'severity' => 'critical',
                'title'    => __("Your site's scheduled tasks stopped", 'fflmonkey-data-feed-for-woocommerce'),
            ]);
        }

        if ($stop !== null) {
            array_unshift($actions, ['severity' => 'critical', 'title' => self::stoppedTitle($stop)]);
        }

        return $actions;
    }

    /**
     * What the stopped licence means for the products.
     *
     * @param string $stop `suspended` or `canceled`.
     *
     * @return string The line.
     */
    private static function stoppedTitle(string $stop): string {

        if ($stop === 'canceled') {
            return __('Your subscription is canceled, so your FFL Monkey products are hidden', 'fflmonkey-data-feed-for-woocommerce');
        }

        return __('Your FFL Monkey products are hidden until your subscription is paid', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * Whether the last successful check-in is too long ago.
     *
     * @param mixed $lastHeartbeat The stored heartbeat.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return bool
     */
    private static function hasGoneSilent($lastHeartbeat, int $now): bool {

        $lastAt = is_array($lastHeartbeat) && isset($lastHeartbeat['at']) ? strtotime((string) $lastHeartbeat['at']) : false;

        return $lastAt !== false && $now - $lastAt > self::SILENT_AFTER && ($lastHeartbeat['ok'] ?? false) === true;
    }
}
