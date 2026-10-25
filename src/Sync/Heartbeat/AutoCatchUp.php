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

namespace Fflmonkey\Feed\Sync\Heartbeat;

use Fflmonkey\Feed\Sync\Catchup\ReplayEvents;

/**
 * Replays the events the reply says this store missed, up to a limit.
 */
final class AutoCatchUp {

    /** Further behind than this wants a new walk, not a queue of events. */
    private const LIMIT = 5000;

    /**
     * @readonly
     *
     * @var ReplayEvents
     */
    private $replayEvents;

    /**
     * Takes the replay.
     *
     * @param ReplayEvents $replayEvents Replays events from a cursor through the normal event path.
     */
    public function __construct(ReplayEvents $replayEvents) {

        $this->replayEvents = $replayEvents;
    }

    /**
     * Replays a gap, or says why it did not.
     *
     * @param int $eventsBehind How many events the backend holds past this store's cursor.
     * @param string $cursor The cursor to replay from.
     *
     * @return array<string,mixed> What to record: `caught_up` with how many were replayed, `catchup_skipped` with why, or nothing.
     */
    public function run(int $eventsBehind, string $cursor): array {

        if ($eventsBehind <= 0) {
            return [];
        }

        if ($eventsBehind > self::LIMIT) {
            return [
                'catchup_skipped' => sprintf(
                    '%d events behind: too far for automatic catch-up; run an initial sync instead.',
                    $eventsBehind
                ),
            ];
        }

        return ['caught_up' => $this->replayEvents->since($cursor)];
    }
}
