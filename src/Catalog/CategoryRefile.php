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

namespace Fflmonkey\Feed\Catalog;

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Catalog\Refile\RefileBatch;
use Fflmonkey\Feed\Catalog\Refile\RefileGuard;
use Fflmonkey\Feed\Catalog\Refile\RefileQueue;
use Fflmonkey\Feed\Catalog\Refile\RefileState;
use Fflmonkey\Feed\Catalog\Refile\RefileStops;

/**
 * Moves every imported product to where its categories go now, when the heartbeat brings a new version.
 */
final class CategoryRefile {

    public const HOOK = 'fflmonkey_feed_category_refile';

    public const GROUP = 'fflmonkey-feed';

    /** Products per batch: one `?ids=` request and up to 50 term writes. */
    public const BATCH_SIZE = 50;

    public const OPTION_STATE   = RefileState::OPTION_STATE;
    public const OPTION_APPLIED = RefileState::OPTION_APPLIED;

    /** What {@see decide()} answers. */
    public const DECISION_ABSENT    = 'absent';
    public const DECISION_UNCHANGED = 'unchanged';
    public const DECISION_ADOPT     = 'adopt';
    public const DECISION_REFILE    = 'refile';

    private const BACKOFF_BASE_SECONDS = 60;
    private const BACKOFF_MAX_SECONDS  = 3600;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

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
     * @var RefileGuard
     */
    private $guard;

    /**
     * @readonly
     *
     * @var RefileBatch
     */
    private $batch;

    /**
     * Wires the re-file.
     *
     * @param BackendClient $client The catalog read API.
     * @param Settings $settings This store's settings.
     * @param ProductWriter $writer Files a product.
     * @param CategoryNameResolver $names The category tree.
     * @param ProductMapper|null $mapper Reads a payload's category path, or the default mapper.
     * @param int $batchSize Products per batch.
     */
    public function __construct(BackendClient $client, Settings $settings, ProductWriter $writer, CategoryNameResolver $names, ?ProductMapper $mapper = null, int $batchSize = self::BATCH_SIZE) {

        $this->settings = $settings;
        $this->state    = new RefileState();
        $this->queue    = new RefileQueue();
        $this->guard    = new RefileGuard($this->state, $this->queue);
        $this->batch    = new RefileBatch(
            $client,
            $settings,
            $writer,
            $names,
            $mapper ?? new ProductMapper(),
            $this->state,
            $this->guard,
            $this->queue,
            new RefileStops($this->state, $this->queue, $this->guard),
            $batchSize
        );
    }

    /**
     * What a heartbeat's version means for this store. Pure.
     *
     * @param string|null $applied The last version applied under this licence.
     * @param mixed $version The version the heartbeat brought.
     * @param mixed $mode The category mode the heartbeat brought.
     * @param bool $neverApplied Whether no version was ever applied here, under any licence.
     *
     * @return string One of the DECISION_* values.
     */
    public static function decide(?string $applied, $version, $mode, bool $neverApplied = true): string {

        if (!is_string($version) || $version === '') {
            return self::DECISION_ABSENT;
        }

        if ($applied === $version) {
            return self::DECISION_UNCHANGED;
        }

        // First sight of the default every store had, with nothing ever applied here: nothing to move.
        if ($applied === null && $neverApplied && $mode === CategoryTree::MODE_OURS && $version === '0') {
            return self::DECISION_ADOPT;
        }

        return self::DECISION_REFILE;
    }

    /**
     * One minute, doubling per consecutive failure, at most an hour. Pure.
     *
     * @param int $attempts How many consecutive failures.
     *
     * @return int Seconds to wait.
     */
    public static function backoffSeconds(int $attempts): int {

        $attempts = max(1, $attempts);

        if ($attempts > 7) {
            return self::BACKOFF_MAX_SECONDS;
        }

        return min(self::BACKOFF_MAX_SECONDS, self::BACKOFF_BASE_SECONDS * (2 ** ($attempts - 1)));
    }

    /**
     * Acts on the version a heartbeat brought, changing the pass under its lock.
     *
     * @param mixed $version The version.
     * @param mixed $mode The category mode.
     *
     * @return string What happened: `absent`, `unchanged`, `adopted`, `queued`, `restarted`, `pending`, `requeued` or `busy` (the lock was held).
     */
    public function onHeartbeat($version, $mode): string {

        $licenseId = $this->settings->licenseId();
        $decision  = self::decide($this->state->appliedVersion($licenseId), $version, $mode, $this->state->neverApplied());

        if ($decision === self::DECISION_ABSENT || $decision === self::DECISION_UNCHANGED) {
            return $decision;
        }

        $version = (string) $version;

        if ($decision === self::DECISION_ADOPT) {
            $this->state->recordApplied($licenseId, $version);

            return 'adopted';
        }

        return $this->guard->locked(function () use ($licenseId, $version): string {

            $state = $this->state->load();

            if ($this->state->isWorkingToward($state, $licenseId, $version)) {
                return $this->continueToward($state);
            }

            return $this->startToward($state, $licenseId, $version);
        }) ?? 'busy';
    }

    /**
     * Runs one bounded batch. The Action Scheduler entry point.
     *
     * @return void
     */
    public function runBatch(): void {

        $this->batch->run();
    }

    /**
     * The pass in progress, or the last one.
     *
     * @return array<string, mixed> The state, or an empty array.
     */
    public function state(): array {

        return $this->state->load();
    }

    /**
     * The version applied under this licence.
     *
     * @param string $licenseId This store's licence.
     *
     * @return string|null The version, or null when none was applied under it.
     */
    public function appliedVersion(string $licenseId): ?string {

        return $this->state->appliedVersion($licenseId);
    }

    /**
     * A pass toward this version exists: a stopped one is retried now, a running one is put back if its chain was lost.
     *
     * @param array<string, mixed> $state The pass.
     *
     * @return string `requeued` or `pending`.
     */
    private function continueToward(array $state): string {

        if (($state['status'] ?? null) === 'stopped') {
            $state['status']   = 'running';
            $state['reason']   = null;
            $state['attempts'] = 0;
            $this->state->save($state);
            $this->queue->queueNow();

            return 'requeued';
        }

        $this->queue->ensureQueued();

        return 'pending';
    }

    /**
     * Starts a fresh pass toward the version, replacing any pass under way, with the cached tree flushed.
     *
     * @param array<string, mixed> $state The pass that was under way, if any.
     * @param string $licenseId This store's licence.
     * @param string $version The version to reach.
     *
     * @return string `restarted` or `queued`.
     */
    private function startToward(array $state, string $licenseId, string $version): string {

        $restarting = in_array($state['status'] ?? null, ['running', 'stopped'], true);

        CategoryNameResolver::flush();

        $this->state->save($this->state->fresh($licenseId, $version));
        $this->queue->queueNow();

        return $restarting ? 'restarted' : 'queued';
    }
}
