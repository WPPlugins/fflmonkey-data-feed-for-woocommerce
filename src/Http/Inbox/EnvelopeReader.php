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

use WP_Error;
use Fflmonkey\Feed\Events\Event;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Events\EventEnvelope;
use Fflmonkey\Feed\Events\MalformedEventException;

/**
 * Decodes a signed body into its events, or the 400 a body that will never parse earns.
 */
final class EnvelopeReader {

    /**
     * The events of a delivery.
     *
     * @param string $rawBody The signed body.
     *
     * @return list<Event>|WP_Error The events in delivery order, or `ffl_malformed_event` (400).
     */
    public static function read(string $rawBody) {

        try {
            return EventEnvelope::parse($rawBody);
        } catch (MalformedEventException $exception) {
            PluginLog::write('warning', 'Inbox refused a delivery with 400 ffl_malformed_event: ' . $exception->getMessage());

            return new WP_Error('ffl_malformed_event', $exception->getMessage(), ['status' => 400]);
        }
    }
}
