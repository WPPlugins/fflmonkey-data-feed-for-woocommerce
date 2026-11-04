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

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Sync\InitialSync\SyncState;

/**
 * Checks in a second time when a check-in moved the walk off `failed`, as the first request already said it had failed.
 */
final class ResumedWalkCheckIn {

    /**
     * Sends the walk's new state and keeps the attention list that answers it, unless the last check-in resumed the walk too and it has failed again since.
     *
     * @param array<string,mixed> $result This check-in's result.
     * @param array<string,mixed>|null $previous The last check-in's result, or null.
     * @param SyncState $reported The walk as this check-in reported it.
     * @param SyncState $current The walk now.
     * @param callable $sendCheckIn Sends the check-in and answers the decoded reply.
     *
     * @return array<string,mixed> The result, with the second reply's attention list when one came.
     */
    public function run(array $result, ?array $previous, SyncState $reported, SyncState $current, callable $sendCheckIn): array {

        if ($reported->status !== SyncState::FAILED || $current->status === SyncState::FAILED || ($previous['walk_resumed'] ?? false) === true) {
            return $result;
        }

        try {
            $result['actions'] = (new HeartbeatReply($sendCheckIn()))->actions();
        } catch (BackendException $exception) {
            PluginLog::write('warning', 'Heartbeat after the walk resumed failed: ' . $exception->getMessage(), $exception->reference());
        }

        return $result;
    }
}
