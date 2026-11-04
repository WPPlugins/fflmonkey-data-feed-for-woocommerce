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

namespace Fflmonkey\Feed\Sync;

use ActionScheduler_Store;
use Fflmonkey\Feed\Events\Event;

/**
 * The event queue on Action Scheduler: one lane per event family, an action per event id, guarded for a store without WooCommerce.
 */
final class Queue {

    public const HOOK_PRODUCT_EVENT = 'fflmonkey_feed_process_event';

    public const HOOK_PRICE_EVENT = 'fflmonkey_feed_process_price_event';

    public const HOOK_LICENSE_EVENT = 'fflmonkey_feed_process_license_event';

    public const GROUP = 'fflmonkey-feed';

    /**
     * Every hook whose pending work is a merchant-visible backlog: the three event lanes and the four long-running jobs.
     *
     * @return list<string> The hooks.
     */
    public static function backlogHooks(): array {

        return [
            self::HOOK_PRODUCT_EVENT,
            self::HOOK_PRICE_EVENT,
            self::HOOK_LICENSE_EVENT,
            'fflmonkey_feed_cancellation_teardown',
            'fflmonkey_feed_sync_page',
            'fflmonkey_feed_category_refile',
            'fflmonkey_feed_create_missing_products',
        ];
    }

    /**
     * Which lane runs an event. By event type, never by the fast-lane toggle.
     *
     * @param Event $event The event.
     *
     * @return string|null The hook, or null for an event type the plugin does not act on.
     */
    public static function hookFor(Event $event): ?string {

        if ($event->isProductEvent()) {
            return self::HOOK_PRODUCT_EVENT;
        }

        if ($event->eventType === 'merchant_price.recomputed') {
            return self::HOOK_PRICE_EVENT;
        }

        if (in_array($event->eventType, ['license.activated', 'license.suspended', 'license.canceled'], true)) {
            return self::HOOK_LICENSE_EVENT;
        }

        return null;
    }

    /**
     * Whether Action Scheduler is loaded.
     *
     * @return bool
     */
    public function isAvailable(): bool {

        return function_exists('as_enqueue_async_action');
    }

    /**
     * Queues an event by id; its body is already in storage. An event already pending is not queued twice.
     *
     * @param Event $event The event.
     * @param string $hook Which lane runs it.
     *
     * @return bool True when the event is pending, false when it could not be queued.
     */
    public function enqueueEvent(Event $event, string $hook = self::HOOK_PRODUCT_EVENT): bool {

        if (!$this->isAvailable()) {
            return false;
        }

        $args = ['event_id' => $event->eventId];

        if ($this->isAlreadyQueued($args, $hook)) {
            return true;
        }

        return as_enqueue_async_action($hook, $args, self::GROUP, false, self::priorityFor($hook)) !== 0;
    }

    /**
     * Pending actions across every backlog hook.
     *
     * @return int The count, zero without Action Scheduler.
     */
    public function pendingCount(): int {

        if (!function_exists('as_get_scheduled_actions')) {
            return 0;
        }

        $total = 0;

        foreach (self::backlogHooks() as $hook) {
            $actions = as_get_scheduled_actions(
                [
                    'hook'     => $hook,
                    'group'    => self::GROUP,
                    'status'   => 'pending',
                    'per_page' => -1,
                ],
                'ids'
            );

            $total += is_array($actions) ? count($actions) : 0;
        }

        return $total;
    }

    /**
     * Whether any of this plugin's actions is due now.
     *
     * @return bool False without Action Scheduler.
     */
    public function hasDueWork(): bool {

        if (!function_exists('as_get_scheduled_actions')) {
            return false;
        }

        $due = as_get_scheduled_actions(
            [
                'group'        => self::GROUP,
                'status'       => ActionScheduler_Store::STATUS_PENDING,
                'date'         => gmdate('Y-m-d H:i:s'),
                'date_compare' => '<=',
                'per_page'     => 1,
            ],
            'ids'
        );

        return is_array($due) && $due !== [];
    }

    /**
     * How soon a lane's work is claimed: the licence lane ahead of catalog throughput. Lower is sooner; 10 is Action Scheduler's default.
     *
     * @param string $hook The lane.
     *
     * @return int The priority.
     */
    private static function priorityFor(string $hook): int {

        return $hook === self::HOOK_LICENSE_EVENT ? 5 : 10;
    }

    /**
     * Whether this exact event is pending on this lane. Matched on the arguments, never with Action Scheduler's own unique flag.
     *
     * @param array<string,mixed> $args The action's arguments.
     * @param string $hook The lane.
     *
     * @return bool
     */
    private function isAlreadyQueued(array $args, string $hook = self::HOOK_PRODUCT_EVENT): bool {

        if (!function_exists('as_get_scheduled_actions')) {
            return false;
        }

        $existing = as_get_scheduled_actions(
            [
                'hook'     => $hook,
                'args'     => $args,
                'group'    => self::GROUP,
                'status'   => ActionScheduler_Store::STATUS_PENDING,
                'per_page' => 1,
            ],
            'ids'
        );

        return is_array($existing) && $existing !== [];
    }
}
