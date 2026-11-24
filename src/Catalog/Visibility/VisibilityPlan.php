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

/**
 * The catalog visibility's next step, from the licence and what the store holds: hide while stopped, restore once not. Pure.
 */
final class VisibilityPlan {

    public const HIDE    = 'hide';
    public const RESTORE = 'restore';
    public const SETTLE  = 'settle';
    public const COUNT   = 'count';
    public const IDLE    = 'idle';

    public const PHASE_HIDING    = 'hiding';
    public const PHASE_HIDDEN    = 'hidden';
    public const PHASE_RESTORING = 'restoring';
    public const PHASE_RESTORED  = 'restored';

    /**
     * The next step.
     *
     * @param bool $isStopped Whether the licence is recorded suspended or canceled.
     * @param array<string,mixed>|null $state The visibility state, or null when none is stored.
     * @param bool $hasPublished Whether a product the plugin owns is still published; asked only while stopped.
     * @param bool $hasMarked Whether a product still carries the hidden mark; asked only while not stopped.
     *
     * @return string One of the step constants.
     */
    public static function next(bool $isStopped, ?array $state, bool $hasPublished, bool $hasMarked = false): string {

        if ($isStopped) {
            return self::whileStopped($state, $hasPublished);
        }

        return self::whileActive($state, $hasMarked);
    }

    /**
     * The step while the licence is stopped: hide what is published, then settle the caches, then the term counts.
     *
     * @param array<string,mixed>|null $state The visibility state.
     * @param bool $hasPublished Whether a product the plugin owns is still published.
     *
     * @return string The step.
     */
    private static function whileStopped(?array $state, bool $hasPublished): string {

        if ($hasPublished) {
            return self::HIDE;
        }

        if (self::phase($state) !== self::PHASE_HIDDEN) {
            return self::SETTLE;
        }

        return self::countsDue($state) ? self::COUNT : self::IDLE;
    }

    /**
     * The step once the licence is no longer stopped: restore what the stop hid, then settle the caches, then the term counts.
     *
     * @param array<string,mixed>|null $state The visibility state.
     * @param bool $hasMarked Whether a product still carries the hidden mark.
     *
     * @return string The step.
     */
    private static function whileActive(?array $state, bool $hasMarked): string {

        if ($hasMarked) {
            return self::RESTORE;
        }

        if (in_array(self::phase($state), [self::PHASE_HIDING, self::PHASE_HIDDEN, self::PHASE_RESTORING], true)) {
            return self::SETTLE;
        }

        return self::countsDue($state) ? self::COUNT : self::IDLE;
    }

    /**
     * The phase the state records.
     *
     * @param array<string,mixed>|null $state The visibility state.
     *
     * @return string|null The phase, or null when there is none.
     */
    private static function phase(?array $state): ?string {

        $phase = $state['phase'] ?? null;

        return is_string($phase) ? $phase : null;
    }

    /**
     * Whether term counts are still to be recounted after a pass.
     *
     * @param array<string,mixed>|null $state The visibility state.
     *
     * @return bool True while they are.
     */
    private static function countsDue(?array $state): bool {

        return ($state['counts_due'] ?? false) === true;
    }
}
