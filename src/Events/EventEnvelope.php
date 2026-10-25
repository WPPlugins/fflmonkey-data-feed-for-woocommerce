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

namespace Fflmonkey\Feed\Events;

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped
// phpcs:disable WordPress.PHP.DevelopmentFunctions.error_log_var_export

/**
 * A webhook delivery body, `{"events": [...]}`, parsed into events.
 */
final class EventEnvelope {

    /** The most events one delivery may carry. */
    private const MAX_EVENTS = 500;

    /**
     * The events in a delivery body.
     *
     * @param string $rawBody The request body, before any decoding.
     *
     * @return list<Event> The events, in delivery order.
     *
     * @throws MalformedEventException When the body is empty, not a JSON object, has no `events` array, carries more than 500 events, or holds an entry that is not an event.
     */
    public static function parse(string $rawBody): array {

        $events = [];

        foreach (self::rawEventsIn(self::decode($rawBody)) as $index => $rawEvent) {
            if (!is_array($rawEvent)) {
                throw new MalformedEventException(sprintf('events[%s] is not an object.', (string) $index));
            }

            $events[] = Event::fromArray($rawEvent);
        }

        return $events;
    }

    /**
     * The body decoded as a JSON object.
     *
     * @param string $rawBody The request body.
     *
     * @return array<string,mixed> The decoded object.
     *
     * @throws MalformedEventException When the body is blank, not valid JSON, or not an object.
     */
    private static function decode(string $rawBody): array {

        if (trim($rawBody) === '') {
            throw new MalformedEventException('Delivery body is empty.');
        }

        // json_last_error() rather than JSON_THROW_ON_ERROR, which PHP 7.2 does not have.
        $decoded = json_decode($rawBody, true, 64);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new MalformedEventException('Delivery body is not valid JSON: ' . json_last_error_msg());
        }

        if (!is_array($decoded)) {
            throw new MalformedEventException('Delivery body must be a JSON object.');
        }

        return $decoded;
    }

    /**
     * The `events` list of a decoded body, unparsed.
     *
     * @param array<string,mixed> $decoded The decoded body.
     *
     * @return array<array-key,mixed> The raw entries.
     *
     * @throws MalformedEventException When the key is missing, not an array, or above the ceiling.
     */
    private static function rawEventsIn(array $decoded): array {

        if (!array_key_exists('events', $decoded)) {
            throw new MalformedEventException('Delivery body has no "events" key.');
        }

        if (!is_array($decoded['events'])) {
            throw new MalformedEventException('"events" must be an array.');
        }

        if (count($decoded['events']) > self::MAX_EVENTS) {
            throw new MalformedEventException(sprintf(
                'Delivery carries %d events, above the %d ceiling.',
                count($decoded['events']),
                self::MAX_EVENTS
            ));
        }

        return $decoded['events'];
    }
}
