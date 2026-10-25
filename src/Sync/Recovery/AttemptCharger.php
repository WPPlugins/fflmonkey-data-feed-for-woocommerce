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

namespace Fflmonkey\Feed\Sync\Recovery;

// The plugin's own table by its Schema name, through $wpdb->update().
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable PluginCheck.Security.DirectDB

use Fflmonkey\Feed\Install\Schema;
use Fflmonkey\Feed\Support\PluginLog;

/**
 * Spends one of a body's attempts and schedules the next with a doubling backoff; says so, once, when it gives up.
 */
final class AttemptCharger {

    /** Longest gap between two attempts at the same body. */
    private const BACKOFF_CAP_SECONDS = 86400;

    /**
     * @readonly
     *
     * @var int
     */
    private $floorSeconds;

    /**
     * @readonly
     *
     * @var int
     */
    private $maxAttempts;

    /**
     * Sets the backoff's floor and the ceiling on attempts.
     *
     * @param int $floorSeconds The first gap; each later one doubles it, up to a day.
     * @param int $maxAttempts The turn at which a body is given up on.
     */
    public function __construct(int $floorSeconds, int $maxAttempts) {

        $this->floorSeconds = $floorSeconds;
        $this->maxAttempts  = $maxAttempts;
    }

    /**
     * Charges the attempt and sets the next-attempt time. A redelivery replaces the row and so resets the count.
     *
     * @param string $eventId The body's event id.
     * @param int $attemptsSoFar Turns the body has already had.
     *
     * @return void
     */
    public function charge(string $eventId, int $attemptsSoFar): void {

        global $wpdb;

        $attempts = $attemptsSoFar + 1;

        $backoff = min(
            $this->floorSeconds * (2 ** ($attempts - 1)),
            self::BACKOFF_CAP_SECONDS
        );

        $wpdb->update(
            Schema::eventPayloadsTable(),
            [
                'attempts'        => $attempts,
                'next_attempt_at' => gmdate('Y-m-d H:i:s', time() + (int) $backoff),
            ],
            ['event_id' => $eventId],
            ['%d', '%s'],
            ['%s']
        );

        if ($attempts < $this->maxAttempts) {
            return;
        }

        PluginLog::write('error', sprintf(
            'Giving up on stored event %s after %d recovery attempts: it has never applied. '
                . 'The body is still in the payload table until retention drops it; check the failed actions '
                . 'under WooCommerce -> Status -> Scheduled Actions for why, and ask the backend to redeliver '
                . 'that cursor once the cause is fixed.',
            $eventId,
            $attempts
        ));
    }
}
