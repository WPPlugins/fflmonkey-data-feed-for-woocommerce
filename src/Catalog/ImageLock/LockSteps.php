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

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;

/**
 * The image lock's locking steps: start a lock, then lock batch after batch.
 */
final class LockSteps {

    private const BATCH = 500;

    /** @var LockState */
    private $state;

    /** @var LockKeys */
    private $keys;

    /** @var LockedAttachments */
    private $attachments;

    /** @var LockBatch */
    private $lockBatch;

    /** @var LockCrypto */
    private $crypto;

    /** @var Settings */
    private $settings;

    /**
     * Wires the state, the key and the batches.
     *
     * @param LockState $state Where the lock stands.
     * @param LockKeys $keys The licence's public key.
     * @param LockedAttachments $attachments The attachments.
     * @param LockBatch $lockBatch Locks one batch.
     * @param LockCrypto $crypto The one-time key and the seal.
     * @param Settings $settings The store's licence.
     */
    public function __construct(LockState $state, LockKeys $keys, LockedAttachments $attachments, LockBatch $lockBatch, LockCrypto $crypto, Settings $settings) {

        $this->state       = $state;
        $this->keys        = $keys;
        $this->attachments = $attachments;
        $this->lockBatch   = $lockBatch;
        $this->crypto      = $crypto;
        $this->settings    = $settings;
    }

    /**
     * Starts a lock: a new one-time key, sealed to the licence's public key.
     *
     * @return bool True.
     */
    public function start(): bool {

        $publicKey = (array) $this->keys->current();
        $key       = $this->crypto->newKey();
        $lockId    = $this->crypto->newLockId();

        $this->state->save([
            'phase'   => LockPlan::LOCKING,
            'lock_id' => $lockId,
            'key_id'  => $publicKey['key_id'],
            'sealed'  => $this->crypto->seal($publicKey['public_key'], $this->settings->licenseId(), $lockId, $key),
            'key'     => LockCrypto::toBase64($key),
        ]);
        PluginLog::write('info', 'The licence is stopped: locking our photographs\' addresses.');

        return true;
    }

    /**
     * Locks the next batch, and once none is left forgets the one-time key.
     *
     * @param array<string,mixed> $state The lock's state.
     *
     * @return bool True while batches remain.
     */
    public function lock(array $state): bool {

        if ($this->lockBatch->lock((string) LockCrypto::fromBase64((string) $state['key']), (string) $state['lock_id'], self::BATCH, (string) home_url()) > 0) {
            return true;
        }

        unset($state['key']);
        $this->state->save(['phase' => LockPlan::LOCKED] + $state);
        CacheFlush::all();
        PluginLog::write('info', sprintf('Our photographs\' addresses are locked: %d attachments.', $this->attachments->count((string) $state['lock_id'])));

        return false;
    }
}
