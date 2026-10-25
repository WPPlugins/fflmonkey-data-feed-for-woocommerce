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

use WP_REST_Response;

/**
 * The inbox's response: the per-event entries, with the status the backend records the delivery by.
 */
final class DeliveryAnswer {

    /**
     * `{results}` with 200, or 503 when any entry asks for a retry, since the backend reads the status alone.
     *
     * @param list<array<string,mixed>> $results One entry per event, in delivery order.
     *
     * @return WP_REST_Response The response.
     */
    public static function respond(array $results): WP_REST_Response {

        foreach ($results as $result) {
            if (Acknowledgement::asksRetry($result)) {
                return new WP_REST_Response(['results' => $results], 503);
            }
        }

        return new WP_REST_Response(['results' => $results], 200);
    }
}
