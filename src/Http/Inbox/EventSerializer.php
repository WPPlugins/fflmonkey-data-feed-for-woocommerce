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

use Fflmonkey\Feed\Events\Event;

/**
 * The stored body a handler re-hydrates an event from.
 */
final class EventSerializer {

    /**
     * Every field of the event, under the envelope's keys.
     *
     * @param Event $event The event.
     *
     * @return array<string,mixed> The body `EventPayloads` keeps.
     */
    public static function serialize(Event $event): array {

        return [
            'event_id'       => $event->eventId,
            'event_type'     => $event->eventType,
            'event_version'  => $event->eventVersion,
            'license_id'     => $event->licenseId,
            'aggregate_type' => $event->aggregateType,
            'aggregate_id'   => $event->aggregateId,
            'cursor'         => $event->cursor,
            'occurred_at'    => $event->occurredAt,
            'payload'        => $event->payload,
            'metadata'       => $event->metadata,
        ];
    }
}
