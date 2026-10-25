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

namespace Fflmonkey\Feed\Http\Inbox;

/**
 * The per-event entries of the inbox's answer.
 */
final class Acknowledgement {

    /**
     * An event the store has dealt with.
     *
     * @param string $eventId The event.
     * @param string $code `queued`, `duplicate`, `skipped_stale` or `ignored`.
     *
     * @return array{event_id:string,status:string,code:string} The entry.
     */
    public static function handled(string $eventId, string $code): array {

        return ['event_id' => $eventId, 'status' => 'ok', 'code' => $code];
    }

    /**
     * An event still owed: nothing was stored or queued, so the backend must deliver it again.
     *
     * @param string $eventId The event.
     * @param string $code `payload_unavailable` or `queue_unavailable`.
     *
     * @return array{event_id:string,status:string,code:string,retry:bool} The entry.
     */
    public static function owed(string $eventId, string $code): array {

        return ['event_id' => $eventId, 'status' => 'error', 'code' => $code, 'retry' => true];
    }

    /**
     * Whether an entry asks for its event again.
     *
     * @param array<string,mixed> $entry The entry.
     *
     * @return bool True when it carries `retry: true`.
     */
    public static function asksRetry(array $entry): bool {

        return ($entry['retry'] ?? false) === true;
    }
}
