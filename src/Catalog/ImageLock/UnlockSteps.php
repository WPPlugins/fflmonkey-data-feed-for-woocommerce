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
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * The image lock's unlocking steps: ask for the key, restore batch after batch, or fetch the photographs again.
 */
final class UnlockSteps {

    private const BATCH = 500;

    private const REFETCH_BATCH = 50;

    private const LONGEST_WAIT_SECONDS = 21600;

    /** @var LockState */
    private $state;

    /** @var LockedAttachments */
    private $attachments;

    /** @var UnlockBatch */
    private $unlockBatch;

    /** @var BackendClient */
    private $client;

    /** @var SafetyNet */
    private $safetyNet;

    /** @var ImageLockGate */
    private $gate;

    /**
     * Wires the state, the backend, the batches and the safety net.
     *
     * @param LockState $state Where the lock stands.
     * @param LockedAttachments $attachments The attachments.
     * @param UnlockBatch $unlockBatch Restores one batch.
     * @param BackendClient $client The backend.
     * @param SafetyNet $safetyNet Fetches the photographs again.
     * @param ImageLockGate $gate The products that waited for the restore.
     */
    public function __construct(LockState $state, LockedAttachments $attachments, UnlockBatch $unlockBatch, BackendClient $client, SafetyNet $safetyNet, ImageLockGate $gate) {

        $this->state       = $state;
        $this->attachments = $attachments;
        $this->unlockBatch = $unlockBatch;
        $this->client      = $client;
        $this->safetyNet   = $safetyNet;
        $this->gate        = $gate;
    }

    /**
     * Asks the backend to open the sealed key.
     *
     * @param array<string,mixed> $state The lock's state.
     *
     * @return bool True when it opened or was refused for good.
     */
    public function unseal(array $state): bool {

        $answer = $this->client->unsealImageLock((string) $state['key_id'], (string) $state['sealed']);
        $read   = UnsealAnswer::read($answer['status'], $answer['body']);

        if ($read['outcome'] === UnsealAnswer::OPENED && $read['lock_id'] === $state['lock_id']) {
            $this->state->save(['phase' => LockPlan::UNLOCKING, 'key' => LockCrypto::toBase64($read['key']), 'attempts' => 0, 'error' => ''] + $state);

            return true;
        }

        if ($read['outcome'] === UnsealAnswer::NOT_NOW) {
            $attempts = (int) ($state['attempts'] ?? 0) + 1;
            $this->state->save(['attempts' => $attempts, 'retry_at' => time() + min(60 * (2 ** min($attempts, 9)), self::LONGEST_WAIT_SECONDS), 'error' => $read['error']] + $state);

            return false;
        }

        $this->state->save(['phase' => LockPlan::REFETCHING, 'after_post_id' => 0, 'error' => $read['error'] !== '' ? $read['error'] : 'other_lock'] + $state);
        PluginLog::write('warning', sprintf('The photographs\' key was refused (%s): fetching them again from the catalog.', $read['error']));

        return true;
    }

    /**
     * Restores the next batch, and once none is left forgets the lock.
     *
     * @param array<string,mixed> $state The lock's state.
     *
     * @return bool True while batches remain.
     */
    public function restore(array $state): bool {

        if ($state['phase'] !== LockPlan::UNLOCKING) {
            $state = ['phase' => LockPlan::UNLOCKING] + $state;
            $this->state->save($state);
        }

        $result = $this->unlockBatch->unlock((string) LockCrypto::fromBase64((string) $state['key']), (string) $state['lock_id'], self::BATCH);

        if ($result['unreadable'] > 0) {
            unset($state['key'], $state['phase']);
            $this->state->save(['phase' => LockPlan::REFETCHING, 'after_post_id' => 0, 'error' => 'unreadable_bundle'] + $state);

            return true;
        }

        if ($result['restored'] > 0) {
            return true;
        }

        $doubled = $this->attachments->doubledCount();

        if ($doubled > 0) {
            PluginLog::write('warning', sprintf('%d posts carry more than one photograph lock bundle: left locked for support.', $doubled));
        }

        if ($this->attachments->count() > 0) {
            unset($state['key'], $state['phase']);
            $this->state->save(['phase' => LockPlan::REFETCHING, 'after_post_id' => 0] + $state);
        } else {
            $this->state->clear();
        }

        $this->refetchDeferred();
        CacheFlush::all();
        PluginLog::write('info', 'Our photographs\' addresses are restored.');

        return false;
    }

    /**
     * Fetches the next locked products again, and settles once none is left.
     *
     * @param array<string,mixed> $state The lock's state.
     *
     * @return bool True while products remain.
     */
    public function refetch(array $state): bool {

        try {
            $result = $this->safetyNet->run((int) ($state['after_post_id'] ?? 0), self::REFETCH_BATCH);
        } catch (BackendException $exception) {
            $this->state->save(['phase' => LockPlan::REFETCHING, 'error' => $exception->getMessage()] + $state);

            return false;
        }

        if (!$result['done']) {
            $this->state->save(['phase' => LockPlan::REFETCHING, 'after_post_id' => $result['last_post_id']] + $state);

            return true;
        }

        $this->state->save(['phase' => LockPlan::SETTLED, 'stranded' => $this->attachments->count()]);
        $this->refetchDeferred();
        CacheFlush::all();
        PluginLog::write('info', 'The photographs were fetched again from the catalog.');

        return false;
    }

    /**
     * Fetches the photographs of products that waited for the restore.
     *
     * @return void
     */
    private function refetchDeferred(): void {

        $deferred = $this->gate->takeDeferred();

        try {
            foreach (array_chunk($deferred, self::REFETCH_BATCH) as $chunk) {
                $this->safetyNet->refetch($chunk);
            }
        } catch (Throwable $exception) {
            PluginLog::write('warning', 'Photographs held during the restore could not be fetched now: ' . $exception->getMessage());
        }
    }
}
