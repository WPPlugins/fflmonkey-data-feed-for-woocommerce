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

namespace Fflmonkey\Feed\Catalog\Visibility;

use Throwable;
use Fflmonkey\Feed\Support\LicenseState;

/**
 * Hides every product the plugin owns while the licence is stopped, and puts back the ones it hid once it is active, a
 * chunk at a time within a time budget, one run at a time.
 */
final class VisibilityRunner {

    /** Seconds an Action Scheduler run may take steps for. */
    public const SCHEDULER_SECONDS = 20;

    /**
     * @readonly
     *
     * @var VisibilityState
     */
    private $state;

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $licenseState;

    /**
     * @readonly
     *
     * @var PluginProducts
     */
    private $products;

    /**
     * @readonly
     *
     * @var VisibilitySteps
     */
    private $steps;

    /**
     * @readonly
     *
     * @var VisibilityLock
     */
    private $lock;

    /**
     * @readonly
     *
     * @var VisibilityQueue
     */
    private $queue;

    /**
     * Wires the state, the reads, the steps, the lock and the queue.
     *
     * @param LicenseState|null $licenseState The recorded licence state, or the stored one.
     */
    public function __construct(?LicenseState $licenseState = null) {

        $this->state        = new VisibilityState();
        $this->licenseState = $licenseState ?? new LicenseState();
        $this->products     = new PluginProducts();
        $this->steps        = new VisibilitySteps($this->state, $this->products);
        $this->lock         = new VisibilityLock();
        $this->queue        = new VisibilityQueue();
    }

    /**
     * The next step, without taking it.
     *
     * @return string One of VisibilityPlan's steps.
     */
    public function nextStep(): string {

        $isStopped = $this->licenseState->isStopped();

        return VisibilityPlan::next(
            $isStopped,
            $this->state->current(),
            $isStopped && $this->products->hasPublished(),
            !$isStopped && $this->products->hasMarked()
        );
    }

    /**
     * Where the visibility stands.
     *
     * @return array<string,mixed>|null The state, or null when none is stored.
     */
    public function state(): ?array {

        return $this->state->current();
    }

    /**
     * What is left: products still on sale while the licence is stopped, or still marked once it is not.
     *
     * @param bool $isHide Whether a hide is asked about, rather than a restore.
     *
     * @return int The count.
     */
    public function remaining(bool $isHide): int {

        return $isHide ? $this->products->countPublished() : $this->products->countMarked();
    }

    /**
     * Queues a run when there is something to do.
     *
     * @return void
     */
    public function nudge(): void {

        if ($this->nextStep() !== VisibilityPlan::IDLE) {
            $this->queue->runSoon();
        }
    }

    /**
     * Records a stop the store just learned of, or how to restore once the licence is active, and queues a run when there is work.
     *
     * @param string $licenceState The state the licence moved to, one of LicenseState's.
     * @param string|null $previous The state it left, or null.
     *
     * @return void
     */
    public function onLicenceChange(string $licenceState, ?string $previous = null): void {

        if (in_array($licenceState, [LicenseState::STATE_SUSPENDED, LicenseState::STATE_CANCELED], true)) {
            $this->state->save(StateChanges::stopRecorded($this->state->current(), $licenceState, gmdate('c')));
        }

        $resumed = $licenceState === LicenseState::STATE_ACTIVE ? StateChanges::resumeRecorded($this->state->current(), $previous) : null;

        if ($resumed !== null) {
            $this->state->save($resumed);
        }

        $this->nudge();
    }

    /**
     * Whether a hide is still to finish: the licence is stopped and a product of ours is on sale, or the pass has not settled.
     *
     * @return bool True while it is.
     */
    public function isHiding(): bool {

        return $this->licenseState->isStopped() && in_array($this->nextStep(), [VisibilityPlan::HIDE, VisibilityPlan::SETTLE], true);
    }

    /**
     * Takes steps until nothing is left or the time is up, then queues a run for what is left; one run at a time.
     *
     * @param float $seconds How long it may take steps for; the step under way when the time is up finishes.
     *
     * @return array{busy:bool,next:string} Whether another run held the lock, and the step that comes next.
     *
     * @throws Throwable When the database refuses, after rolling the chunk back.
     */
    public function run(float $seconds): array {

        $lock = $this->lock->acquire();

        if ($lock === null) {
            return ['busy' => true, 'next' => $this->nextStep()];
        }

        try {
            $next = $this->takeSteps($seconds);
        } finally {
            $this->lock->release($lock);
        }

        if ($next !== VisibilityPlan::IDLE) {
            $this->queue->runSoon();
        }

        return ['busy' => false, 'next' => $next];
    }

    /**
     * Takes steps until one says nothing may follow or the time is up.
     *
     * @param float $seconds How long it may take steps for.
     *
     * @return string The step that comes next.
     *
     * @throws Throwable When the database refuses, after rolling the chunk back.
     */
    private function takeSteps(float $seconds): string {

        $deadline = microtime(true) + $seconds;

        do {
            $hasMore = $this->steps->take($this->nextStep(), $this->stop());
        } while ($hasMore && microtime(true) < $deadline);

        return $this->nextStep();
    }

    /**
     * The stopped state the licence is in.
     *
     * @return string|null `suspended` or `canceled`, or null while it is not stopped.
     */
    private function stop(): ?string {

        if (!$this->licenseState->isStopped()) {
            return null;
        }

        return (string) ($this->licenseState->current()['state'] ?? '');
    }
}
