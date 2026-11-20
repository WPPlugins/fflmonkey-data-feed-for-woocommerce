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

/**
 * What the image lock does next, from its state, the licence's status, the key and the locked attachments.
 */
final class LockPlan {

    public const IDLE    = 'idle';
    public const START   = 'start';
    public const LOCK    = 'lock';
    public const UNSEAL  = 'unseal';
    public const WAIT    = 'wait';
    public const RESTORE = 'restore';
    public const REFETCH = 'refetch';

    public const LOCKING    = 'locking';
    public const LOCKED     = 'locked';
    public const UNLOCKING  = 'unlocking';
    public const REFETCHING = 'refetching';
    public const SETTLED    = 'settled';

    /**
     * The next step.
     *
     * @param array<string,mixed>|null $state The lock's state.
     * @param bool $isStopped Whether the licence is suspended or canceled.
     * @param bool $hasPublicKey Whether a heartbeat brought the public key.
     * @param bool $hasLocked Whether locked attachments exist.
     * @param int $now The time, as a Unix timestamp.
     *
     * @return string One of the step constants.
     */
    public function next(?array $state, bool $isStopped, bool $hasPublicKey, bool $hasLocked, int $now): string {

        $phase = isset($state['phase']) && is_string($state['phase']) ? $state['phase'] : null;

        if ($phase === null || $phase === self::SETTLED) {
            return $this->unlocked($phase, $isStopped, $hasPublicKey, $hasLocked);
        }

        if ($phase === self::LOCKING) {
            return $isStopped ? self::LOCK : self::RESTORE;
        }

        if ($phase === self::UNLOCKING) {
            return self::RESTORE;
        }

        if ($isStopped) {
            return self::IDLE;
        }

        if ($phase === self::REFETCHING || !isset($state['sealed']) || !is_string($state['sealed']) || $state['sealed'] === '') {
            return self::REFETCH;
        }

        return (int) ($state['retry_at'] ?? 0) > $now ? self::WAIT : self::UNSEAL;
    }

    /**
     * Whether, in this phase, product photographs must wait for the restore.
     *
     * @param array<string,mixed>|null $state The lock's state.
     * @param bool $isStopped Whether the licence is suspended or canceled.
     *
     * @return bool True while a restore is due and the licence is active.
     */
    public function isRestorePending(?array $state, bool $isStopped): bool {

        $phase = $state['phase'] ?? null;

        return !$isStopped && in_array($phase, [self::LOCKING, self::LOCKED, self::UNLOCKING], true);
    }

    /**
     * The next step when no lock is under way.
     *
     * @param string|null $phase Null, or settled after the safety net.
     * @param bool $isStopped Whether the licence is suspended or canceled.
     * @param bool $hasPublicKey Whether a heartbeat brought the public key.
     * @param bool $hasLocked Whether locked attachments exist.
     *
     * @return string Start, refetch or idle.
     */
    private function unlocked(?string $phase, bool $isStopped, bool $hasPublicKey, bool $hasLocked): string {

        if ($isStopped) {
            return $hasPublicKey ? self::START : self::IDLE;
        }

        return $phase === null && $hasLocked ? self::REFETCH : self::IDLE;
    }
}
