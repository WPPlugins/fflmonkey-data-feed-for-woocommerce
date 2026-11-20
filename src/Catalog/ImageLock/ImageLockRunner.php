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

namespace Fflmonkey\Feed\Catalog\ImageLock;

use Throwable;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Catalog\BackendClient;

/**
 * Runs the image lock: locks the plugin's attachments while the licence is stopped, and unlocks them, or fetches them again, once it is active.
 */
final class ImageLockRunner {

    public const BUSY = 'busy';

    private const BUSY_RETRY_SECONDS = 60;

    /** @var LockPlan */
    private $plan;

    /** @var LockState */
    private $state;

    /** @var LockKeys */
    private $keys;

    /** @var LicenseState */
    private $licenseState;

    /** @var LockedAttachments */
    private $attachments;

    /** @var ImageLockQueue */
    private $queue;

    /** @var RunnerLock */
    private $runnerLock;

    /** @var LockSteps */
    private $lockSteps;

    /** @var UnlockSteps */
    private $unlockSteps;

    /**
     * Wires the plan, the state and the batches.
     *
     * @param BackendClient $client The backend.
     * @param SafetyNet $safetyNet Fetches the photographs again.
     * @param Settings $settings The store's licence.
     */
    public function __construct(BackendClient $client, SafetyNet $safetyNet, Settings $settings) {

        $crypto             = new LockCrypto();
        $attachments        = new LockedAttachments();
        $writer             = new RowWriter();
        $this->plan         = new LockPlan();
        $this->state        = new LockState();
        $this->keys         = new LockKeys();
        $this->licenseState = new LicenseState();
        $this->attachments  = $attachments;
        $this->queue        = new ImageLockQueue();
        $this->runnerLock   = new RunnerLock();
        $this->lockSteps    = new LockSteps($this->state, $this->keys, $attachments, new LockBatch($attachments, $writer, $crypto), $crypto, $settings);
        $this->unlockSteps  = new UnlockSteps($this->state, $attachments, new UnlockBatch($attachments, $writer, $crypto), $client, $safetyNet, new ImageLockGate());
    }

    /**
     * The next step, without taking it.
     *
     * @return string One of LockPlan's steps.
     */
    public function nextStep(): string {

        return $this->plan->next($this->state->current(), $this->licenseState->isStopped(), $this->keys->current() !== null, $this->attachments->count() > 0, time());
    }

    /**
     * Queues a run when there is something to do: now, or when a wait ends.
     *
     * @return void
     */
    public function nudge(): void {

        $step = $this->nextStep();

        if ($step === LockPlan::WAIT) {
            $this->queue->runAt((int) ($this->state->current()['retry_at'] ?? time()));

            return;
        }

        if ($step !== LockPlan::IDLE) {
            $this->queue->runSoon();
        }
    }

    /**
     * Takes steps until the lock has nothing to do now or the time is up, then queues what is left; one run at a time.
     *
     * @param int $seconds How long it may run.
     *
     * @return string The last step taken, or BUSY when another run holds the lock.
     *
     * @throws Throwable When the database refuses, after rolling back.
     */
    public function run(int $seconds): string {

        $lock = $this->runnerLock->acquire();

        if ($lock === null) {
            $this->queue->runAt(time() + self::BUSY_RETRY_SECONDS);

            return self::BUSY;
        }

        try {
            $last = $this->steps($seconds);
        } finally {
            $this->runnerLock->release($lock);
        }

        if ($last['more']) {
            $this->queue->runSoon();
        }

        if ($last['step'] === LockPlan::UNSEAL || $last['step'] === LockPlan::WAIT) {
            $this->nudge();
        }

        return $last['step'];
    }

    /**
     * Asks for the sealed key at once, whatever wait an earlier answer set.
     *
     * @return void
     */
    public function retryNow(): void {

        $state = $this->state->current();

        if ($state !== null) {
            $this->state->save(['retry_at' => 0] + $state);
        }
    }

    /**
     * Sends the locked attachments through the safety net, from the first product.
     *
     * @return void
     */
    public function refetchNow(): void {

        $state = $this->state->current() ?? [];
        unset($state['key'], $state['phase']);
        $this->state->save(['phase' => LockPlan::REFETCHING, 'after_post_id' => 0] + $state);
    }

    /**
     * Takes steps until the lock has nothing to do now or the time is up.
     *
     * @param int $seconds How long it may run.
     *
     * @return array{step:string,more:bool} The last step taken, and whether another may follow.
     */
    private function steps(int $seconds): array {

        $deadline = time() + $seconds;

        do {
            $state = $this->state->current();
            $step  = $this->plan->next($state, $this->licenseState->isStopped(), $this->keys->current() !== null, $this->attachments->count() > 0, time());
            $more  = $this->take($step, $state ?? []);
        } while ($more && time() < $deadline);

        return ['step' => $step, 'more' => $more];
    }

    /**
     * Takes one step.
     *
     * @param string $step The step.
     * @param array<string,mixed> $state The lock's state.
     *
     * @return bool True when another step may follow at once.
     */
    private function take(string $step, array $state): bool {

        switch ($step) {
            case LockPlan::START:
                return $this->lockSteps->start();
            case LockPlan::LOCK:
                return $this->lockSteps->lock($state);
            case LockPlan::UNSEAL:
                return $this->unlockSteps->unseal($state);
            case LockPlan::RESTORE:
                return $this->unlockSteps->restore($state);
            case LockPlan::REFETCH:
                return $this->unlockSteps->refetch($state);
            default:
                return false;
        }
    }
}
