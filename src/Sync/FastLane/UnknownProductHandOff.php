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

namespace Fflmonkey\Feed\Sync\FastLane;

use Fflmonkey\Feed\Events\Event;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Sync\MissingProducts;
use Fflmonkey\Feed\Catalog\PriceProjection;
use Fflmonkey\Feed\Sync\Heartbeat\WalkStarter;
use Fflmonkey\Feed\Sync\InitialSync\SyncState;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;
use Fflmonkey\Feed\Sync\InitialSync\SyncStateStore;
use Fflmonkey\Feed\Catalog\Teardown\CatalogueRemoval;

/**
 * Hands the unknown products an event shows as visible to MissingProducts, which creates them, or to the first walk when none has started. A hidden one has nothing to create.
 */
final class UnknownProductHandOff {

    /** How many of the unknown ids one log line names. */
    private const LOGGED_IDS = 20;

    /**
     * @readonly
     *
     * @var SyncStateStore
     */
    private $walkState;

    /**
     * @readonly
     *
     * @var WalkStarter
     */
    private $walkStarter;

    /**
     * Wires the hand-off.
     *
     * @param SyncStateStore $walkState The walk's state.
     * @param WalkStarter $walkStarter Starts the first walk.
     */
    public function __construct(SyncStateStore $walkState, WalkStarter $walkStarter) {

        $this->walkState   = $walkState;
        $this->walkStarter = $walkStarter;
    }

    /**
     * Queues the visible unknowns for creation, or leaves them to the first walk, and logs the whole set.
     *
     * @param Event $event The event, for its cursor and id.
     * @param list<array<string,mixed>> $rows The event's `products[]` entries.
     * @param list<int> $unknownIds The products no local post carries.
     *
     * @return void
     */
    public function handOff(Event $event, array $rows, array $unknownIds): void {

        $visible = $this->visibleAmong($rows, $unknownIds);
        $named   = $this->namedLine($event, $unknownIds);
        $walk    = $this->walkState->load();

        if (!$walk->hasStarted()) {
            $hasStartedWalk = $this->walkStarter->startFirstIfDue($walk, count($visible));

            PluginLog::write('info', sprintf(
                '%s No walk has run yet: %d visible left to the first walk%s.',
                $named,
                count($visible),
                $hasStartedWalk ? ', started now' : ''
            ));

            return;
        }

        if ((new CatalogueRemoval())->isMarked()) {
            PluginLog::write('info', sprintf('%s The merchant removed the catalogue: none created.', $named));

            return;
        }

        $unreached = $this->notReachedBy($walk, $visible);

        MissingProducts::enqueue($unreached, $event->cursor);

        PluginLog::write('info', sprintf(
            '%s %d visible queued for creation, %d left to the running walk.',
            $named,
            count($unreached),
            count($visible) - count($unreached)
        ));
    }

    /**
     * Of these products, those a running walk has no page left for.
     *
     * @param SyncState $walk The walk's state.
     * @param list<int> $productIds The canonical product ids.
     *
     * @return list<int> The ids only a creation can bring.
     */
    private function notReachedBy(SyncState $walk, array $productIds): array {

        $unreached = [];

        foreach ($productIds as $productId) {
            if (!$walk->willReach($productId)) {
                $unreached[] = $productId;
            }
        }

        return $unreached;
    }

    /**
     * The log line's opening: the event and the unknown ids it named.
     *
     * @param Event $event The event.
     * @param list<int> $unknownIds The products no local post carries.
     *
     * @return string The sentence, ending in a full stop.
     */
    private function namedLine(Event $event, array $unknownIds): string {

        return sprintf(
            'Event %s named %d product(s) this store does not have: %s.',
            $event->eventId,
            count($unknownIds),
            implode(', ', array_slice($unknownIds, 0, self::LOGGED_IDS))
        );
    }

    /**
     * Of the ids, those whose row in this event says visible. A row that does not parse was already logged by the lane.
     *
     * @param list<array<string,mixed>> $rows The event's `products[]` entries.
     * @param list<int> $ids The ids to look for.
     *
     * @return list<int> The visible ones, in row order.
     */
    private function visibleAmong(array $rows, array $ids): array {

        $wanted  = array_flip($ids);
        $visible = [];

        foreach ($rows as $row) {
            try {
                $projection = PriceProjection::fromRow($row);
            } catch (InvalidPayloadException $exception) {
                continue;
            }

            if ($projection->isVisible && isset($wanted[$projection->productId])) {
                $visible[] = $projection->productId;
            }
        }

        return $visible;
    }
}
