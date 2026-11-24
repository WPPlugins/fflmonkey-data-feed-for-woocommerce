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
 * How the catalog visibility's state moves from one step to the next. Pure: the time is an argument.
 */
final class StateChanges {

    /** The restore puts the hidden drafts back on sale. */
    public const RESTORE_PUBLISH = 'publish';

    /** The restore only takes the hidden marks away. */
    public const RESTORE_DROP = 'drop';

    /**
     * The state once the store learns its licence stopped: a stop already being hidden keeps its count.
     *
     * @param array<string,mixed>|null $state The state before.
     * @param string $stop `suspended` or `canceled`.
     * @param string $now The time, ISO 8601 in UTC.
     *
     * @return array<string,mixed> The state after.
     */
    public static function stopRecorded(?array $state, string $stop, string $now): array {

        if (self::isHidingOrHidden($state)) {
            $state = ['stop' => $stop] + (array) $state;
            unset($state['restore']);

            return $state;
        }

        return [
            'phase'      => VisibilityPlan::PHASE_HIDING,
            'stop'       => $stop,
            'hidden'     => 0,
            'started_at' => $now,
        ];
    }

    /**
     * The state as a hide chunk starts: the stop recorded, and a new count unless this stop is already being hidden.
     *
     * @param array<string,mixed>|null $state The state before.
     * @param string $stop `suspended` or `canceled`.
     * @param string $now The time, ISO 8601 in UTC.
     *
     * @return array<string,mixed> The state after.
     */
    public static function hidingStarted(?array $state, string $stop, string $now): array {

        $state = self::stopRecorded($state, $stop, $now);

        return ['phase' => VisibilityPlan::PHASE_HIDING] + $state;
    }

    /**
     * The state after a hide chunk.
     *
     * @param array<string,mixed> $state The state before.
     * @param int $count How many products the chunk hid.
     *
     * @return array<string,mixed> The state after.
     */
    public static function hiddenAdded(array $state, int $count): array {

        return ['hidden' => (int) ($state['hidden'] ?? 0) + $count] + $state;
    }

    /**
     * The state once the licence is active again: how the restore treats the hidden drafts. After a cancellation the walk
     * brings the catalog back, so the marks are only taken away.
     *
     * @param array<string,mixed>|null $state The state before.
     * @param string|null $previous The stopped state the licence left, or null.
     *
     * @return array<string,mixed>|null The state after, or null when none is stored.
     */
    public static function resumeRecorded(?array $state, ?string $previous): ?array {

        if ($state === null) {
            return null;
        }

        return ['restore' => $previous === 'canceled' ? self::RESTORE_DROP : self::RESTORE_PUBLISH] + $state;
    }

    /**
     * The state as a restore chunk starts: a new count unless this restore is already under way.
     *
     * @param array<string,mixed>|null $state The state before.
     * @param string $now The time, ISO 8601 in UTC.
     *
     * @return array<string,mixed> The state after.
     */
    public static function restoringStarted(?array $state, string $now): array {

        if (($state['phase'] ?? null) === VisibilityPlan::PHASE_RESTORING) {
            return (array) $state;
        }

        return [
            'phase'              => VisibilityPlan::PHASE_RESTORING,
            'restored'           => 0,
            'restore_started_at' => $now,
        ] + (array) $state;
    }

    /**
     * The state after a restore chunk.
     *
     * @param array<string,mixed> $state The state before.
     * @param int $count How many products the chunk put back on sale.
     *
     * @return array<string,mixed> The state after.
     */
    public static function restoredAdded(array $state, int $count): array {

        return ['restored' => (int) ($state['restored'] ?? 0) + $count] + $state;
    }

    /**
     * Whether the restore puts the hidden drafts back on sale, or only takes their marks away.
     *
     * @param array<string,mixed>|null $state The state.
     *
     * @return bool True when it publishes: the default, and after a suspension.
     */
    public static function restorePublishes(?array $state): bool {

        $mode = $state['restore'] ?? (($state['stop'] ?? null) === 'canceled' ? self::RESTORE_DROP : self::RESTORE_PUBLISH);

        return $mode === self::RESTORE_PUBLISH;
    }

    /**
     * The state once a pass has nothing left: its phase closed and the term counts due from the first term.
     *
     * @param array<string,mixed>|null $state The state before.
     * @param string $phase The phase the pass ends in.
     * @param string $now The time, ISO 8601 in UTC.
     *
     * @return array<string,mixed> The state after.
     */
    public static function settled(?array $state, string $phase, string $now): array {

        return [
            'phase'        => $phase,
            'counts_due'   => true,
            'counts_after' => 0,
            'settled_at'   => $now,
        ] + (array) $state;
    }

    /**
     * The state after a page of term counts.
     *
     * @param array<string,mixed> $state The state before.
     * @param int|null $lastCounted The last term counted, or null when none was left.
     *
     * @return array<string,mixed> The state after.
     */
    public static function counted(array $state, ?int $lastCounted): array {

        return [
            'counts_due'   => $lastCounted !== null,
            'counts_after' => $lastCounted ?? 0,
        ] + $state;
    }

    /**
     * The term counts' cursor.
     *
     * @param array<string,mixed>|null $state The state.
     *
     * @return int The last term counted, 0 before the first.
     */
    public static function countsAfter(?array $state): int {

        return (int) ($state['counts_after'] ?? 0);
    }

    /**
     * Whether the state records a stop being hidden or already hidden.
     *
     * @param array<string,mixed>|null $state The state.
     *
     * @return bool True while it does.
     */
    private static function isHidingOrHidden(?array $state): bool {

        return in_array($state['phase'] ?? null, [VisibilityPlan::PHASE_HIDING, VisibilityPlan::PHASE_HIDDEN], true);
    }
}
