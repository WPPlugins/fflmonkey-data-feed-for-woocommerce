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

namespace Fflmonkey\Feed\Connect;

use Fflmonkey\Feed\Support\LicenseState;

/**
 * What the `/plugin/token` answer says about the licence, recorded as the heartbeat records it: stopped on a refusal, active on a grant.
 */
final class TokenLicenseState {

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $state;

    /**
     * Takes the recorded licence state.
     *
     * @param LicenseState|null $state The recorded state, or the stored one.
     */
    public function __construct(?LicenseState $state = null) {

        $this->state = $state ?? new LicenseState();
    }

    /**
     * The stopped state a refusal says the licence is in. Pure.
     *
     * @param string $reason The refusal's `error`.
     * @param array<string, mixed> $body The decoded refusal.
     *
     * @return string|null `suspended` or `canceled`, or null when the refusal says neither.
     */
    public static function stopFor(string $reason, array $body): ?string {

        if ($reason !== 'license_suspended') {
            return null;
        }

        $status = $body['status'] ?? LicenseState::STATE_SUSPENDED;

        return in_array($status, [LicenseState::STATE_SUSPENDED, LicenseState::STATE_CANCELED], true) ? $status : null;
    }

    /**
     * Whether a grant says the licence is active. Pure.
     *
     * @param array<string, mixed> $license The grant's `license`.
     *
     * @return bool True for an active licence; a pending one says nothing about a stop.
     */
    public static function isActive(array $license): bool {

        return ($license['status'] ?? null) === LicenseState::STATE_ACTIVE;
    }

    /**
     * Records the stop a refusal names, once, never turning a cancellation back into a suspension.
     *
     * @param string $reason The refusal's `error`.
     * @param array<string, mixed> $body The decoded refusal.
     *
     * @return void
     */
    public function refused(string $reason, array $body): void {

        $stop = self::stopFor($reason, $body);

        if ($stop === null || $this->state->isCanceled() || ($stop === LicenseState::STATE_SUSPENDED && $this->state->isStopped())) {
            return;
        }

        $this->state->record($stop, 'license_' . $stop, 'token');
    }

    /**
     * Clears a recorded stop when the grant says the licence is active.
     *
     * @param array<string, mixed> $license The grant's `license`.
     *
     * @return void
     */
    public function granted(array $license): void {

        if (!self::isActive($license) || !$this->state->isStopped()) {
            return;
        }

        $this->state->clear();
    }
}
