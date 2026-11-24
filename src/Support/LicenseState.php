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

namespace Fflmonkey\Feed\Support;

/**
 * The store's last-known licence entitlement, learned from a 403 or a licence event and fired as an action on every transition.
 */
final class LicenseState {

    public const OPTION = 'fflmonkey_feed_license_state';

    /** Fired on every state transition with (newState, previousState). */
    public const ACTION_CHANGED = 'fflmonkey_feed_license_state_changed';

    public const STATE_SUSPENDED = 'suspended';
    public const STATE_CANCELED  = 'canceled';
    public const STATE_PENDING   = 'pending';

    /** The entitled state. Never stored: `current()` answering null is this state. */
    public const STATE_ACTIVE = 'active';

    /**
     * The recorded state.
     *
     * @return array{state:string, reason:string, source:string, detected_at:string}|null The state, or null when the licence is believed active.
     */
    public function current(): ?array {

        $raw = get_option(self::OPTION, null);

        if (!is_array($raw) || !isset($raw['state']) || !is_string($raw['state'])) {
            return null;
        }

        return [
            'state'       => $raw['state'],
            'reason'      => is_string($raw['reason'] ?? null) ? $raw['reason'] : '',
            'source'      => is_string($raw['source'] ?? null) ? $raw['source'] : '',
            'detected_at' => is_string($raw['detected_at'] ?? null) ? $raw['detected_at'] : '',
        ];
    }

    /**
     * Records a not-entitled state. The same state twice is no transition and fires nothing.
     *
     * @param string $state One of the STATE_* constants.
     * @param string $reason The backend's machine-readable reason, verbatim.
     * @param string $source `pull_403`, `event`, `heartbeat`, `token` or `catalog_visibility`: where the state was learned.
     *
     * @return void
     */
    public function record(string $state, string $reason, string $source): void {

        $previous = $this->current();

        if ($previous !== null && $previous['state'] === $state) {
            return;
        }

        update_option(self::OPTION, [
            'state'       => $state,
            'reason'      => $reason,
            'source'      => $source,
            'detected_at' => gmdate('c'),
        ], false);

        // ACTION_CHANGED is a prefixed hook name; the sniff cannot resolve a class constant.
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound
        do_action(self::ACTION_CHANGED, $state, $previous['state'] ?? null);
    }

    /**
     * Forgets the recorded state and announces the recovery with the state just left.
     *
     * @return void
     */
    public function clear(): void {

        $previous = $this->current();

        if ($previous === null) {
            return;
        }

        delete_option(self::OPTION);

        // ACTION_CHANGED is a prefixed hook name; the sniff cannot resolve a class constant.
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound
        do_action(self::ACTION_CHANGED, self::STATE_ACTIVE, $previous['state']);
    }

    /**
     * Whether sync work should stop before it spends a request.
     *
     * @return bool
     */
    public function isBlocked(): bool {

        return $this->current() !== null;
    }

    /**
     * Whether the licence is recorded as canceled.
     *
     * @return bool
     */
    public function isCanceled(): bool {

        return ($this->current()['state'] ?? null) === self::STATE_CANCELED;
    }

    /**
     * Whether the licence is recorded as suspended or canceled.
     *
     * @return bool True while the licence is suspended or canceled, false while active or pending.
     */
    public function isStopped(): bool {

        return in_array($this->current()['state'] ?? null, [self::STATE_SUSPENDED, self::STATE_CANCELED], true);
    }
}
