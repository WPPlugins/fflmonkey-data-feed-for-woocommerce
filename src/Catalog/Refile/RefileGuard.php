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

namespace Fflmonkey\Feed\Catalog\Refile;

use Fflmonkey\Feed\Support\PluginLog;

/**
 * Changes the category re-file's pass under its lock, and only while it is still the pass a batch began.
 */
final class RefileGuard {

    /** Seconds before a batch that could not take the lock runs again. */
    public const RETRY_SECONDS = 60;

    /**
     * @readonly
     *
     * @var RefileState
     */
    private $state;

    /**
     * @readonly
     *
     * @var RefileQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var RefileLock
     */
    private $lock;

    /**
     * Wires the guard.
     *
     * @param RefileState $state The re-file's options.
     * @param RefileQueue $queue The batch actions.
     * @param RefileLock|null $lock The lock, or a new one.
     */
    public function __construct(RefileState $state, RefileQueue $queue, ?RefileLock $lock = null) {

        $this->state = $state;
        $this->queue = $queue;
        $this->lock  = $lock ?? new RefileLock();
    }

    /**
     * Whether the pass now is the running pass a batch began. Pure.
     *
     * @param array<string, mixed> $current The pass as it is now.
     * @param array<string, mixed> $began The pass as the batch read it.
     *
     * @return bool True when it is the same pass and it is still running.
     */
    public static function isSamePass(array $current, array $began): bool {

        $runId = $began['run_id'] ?? null;

        return is_string($runId)
            && $runId !== ''
            && ($current['run_id'] ?? null) === $runId
            && ($current['status'] ?? null) === 'running';
    }

    /**
     * Runs work under the lock.
     *
     * @param callable():string $work The work.
     *
     * @return string|null What the work answered, or null when the lock could not be taken.
     */
    public function locked(callable $work): ?string {

        $lock = $this->lock->acquire();

        if ($lock === null) {
            return null;
        }

        try {
            return $work();
        } finally {
            $this->lock->release($lock);
        }
    }

    /**
     * Writes the pass under the lock, over the pass as it is now, unless it is no longer the pass the batch began.
     *
     * @param array<string, mixed> $began The pass as the batch read it.
     * @param callable(array<string, mixed>):void $write Writes the pass it is given.
     *
     * @return void
     */
    public function whilePassIsCurrent(array $began, callable $write): void {

        $answer = $this->locked(function () use ($began, $write): string {

            $current = $this->state->load();

            if (!self::isSamePass($current, $began)) {
                return 'superseded';
            }

            $write($current);

            return 'written';
        });

        if ($answer !== null) {
            return;
        }

        PluginLog::write('info', sprintf('Category re-file batch could not take its lock and runs again in %d seconds.', self::RETRY_SECONDS));
        $this->queue->ensureQueued(self::RETRY_SECONDS);
    }
}
