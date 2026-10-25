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

namespace Fflmonkey\Feed\Http;

use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use Fflmonkey\Feed\Sync\Queue;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Sync\Supersession;
use Fflmonkey\Feed\Events\EventPayloads;
use Fflmonkey\Feed\Events\ProcessedEvents;
use Fflmonkey\Feed\Http\Inbox\DeliveryCheck;
use Fflmonkey\Feed\Http\Inbox\DeliveryAnswer;
use Fflmonkey\Feed\Http\Inbox\EnvelopeReader;
use Fflmonkey\Feed\Http\Inbox\EventAcceptance;

/**
 * `POST /wp-json/fflmonkey/v1/inbox`, the webhook receiver: verify, decide, enqueue, respond. It never writes a product.
 */
final class InboxController {

    /**
     * @readonly
     *
     * @var DeliveryCheck
     */
    private $deliveryCheck;

    /**
     * @readonly
     *
     * @var EventAcceptance
     */
    private $acceptance;

    public const NAMESPACE = 'fflmonkey/v1';
    public const ROUTE     = '/inbox';

    /**
     * Takes the settings and the collaborators each event is decided with.
     *
     * @param Settings $settings The plugin's settings.
     * @param ProcessedEvents $processed The idempotency ledger.
     * @param Supersession $supersession The per-product cursor check.
     * @param Queue $queue Action Scheduler.
     * @param EventPayloads|null $payloads Where a queued event's body waits; the default store when null.
     */
    public function __construct(
        Settings $settings,
        ProcessedEvents $processed,
        Supersession $supersession,
        Queue $queue,
        ?EventPayloads $payloads = null
    ) {

        $this->deliveryCheck = new DeliveryCheck($settings);
        $this->acceptance    = new EventAcceptance($processed, $supersession, $queue, $payloads ?? new EventPayloads());
    }

    /**
     * Registers the route. The signature is the authentication, so the permission callback lets every request in.
     *
     * @return void
     */
    public function registerRoutes(): void {

        register_rest_route(self::NAMESPACE, self::ROUTE, [
            'methods'             => 'POST',
            'callback'            => [$this, 'handle'],
            'permission_callback' => '__return_true',
        ]);
    }

    /**
     * Answers one delivery.
     *
     * @param WP_REST_Request $request The delivery.
     *
     * @return WP_REST_Response|WP_Error The per-event acknowledgements, or the refusal.
     */
    public function handle(WP_REST_Request $request) {

        $rawBody = $request->get_body();
        $refusal = $this->deliveryCheck->refusal($request, $rawBody);

        if ($refusal !== null) {
            return $refusal;
        }

        $events = EnvelopeReader::read($rawBody);

        if ($events instanceof WP_Error) {
            return $events;
        }

        $results = [];

        foreach ($events as $event) {
            $results[] = $this->acceptance->decide($event);
        }

        return DeliveryAnswer::respond($results);
    }
}
