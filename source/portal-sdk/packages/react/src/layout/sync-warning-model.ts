/**
 * FFL Monkey merchant screens (@fflmonkey/portal-sdk).
 *
 * The merchant's admin screens for Data Feed and FFL Checkout, compiled into
 * the plugins and the backend.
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
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

import { t } from '../i18n/index';
import { elapsed, timeAgo } from '../lib/time-ago';
import type { PortalLicense } from '../pages/license/api';
import type { StoreHealth } from '../pages/settings/health-api';

export type SyncWarningKind = 'stopped' | 'paused' | 'quiet';

export type SyncWarning = {
    kind: SyncWarningKind;
    title: string;
    words: string;
    action: 'resume-updates' | 'check-connection' | null;
};

export type SyncWarningInput = {
    licenseStatus: PortalLicense['status'];
    /** Undefined while loading, or when the backend has no health endpoint. */
    health: StoreHealth | undefined;
    now: number;
};

/**
 * The warning above the Data Feed tabs: the licence stopped, updates paused, or the store not checking in.
 *
 * @param input The licence's status, the backend's health and the time now.
 * @returns The most important warning that applies, or null when prices and stock are flowing.
 */
export function syncWarning(input: SyncWarningInput): SyncWarning | null {
    return licenceStopped(input) ?? updatesPaused(input) ?? storeQuiet(input);
}

/**
 * A suspended or cancelled licence.
 *
 * @param input The warning's input.
 * @returns The warning, or null.
 */
function licenceStopped({ licenseStatus }: SyncWarningInput): SyncWarning | null {
    if (licenseStatus !== 'suspended' && licenseStatus !== 'canceled') return null;

    return {
        kind: 'stopped',
        title: licenseStatus === 'suspended' ? t('Your licence is suspended') : t('Your licence is cancelled'),
        words: t('Prices and stock have stopped updating.'),
        action: null,
    };
}

/**
 * Updates the merchant paused, with how old the store's prices and stock are.
 *
 * @param input The warning's input.
 * @returns The warning, or null.
 */
function updatesPaused({ health, now }: SyncWarningInput): SyncWarning | null {
    const updates = health?.updates;

    if (!updates?.paused) return null;

    const since = updates.paused_since;

    return {
        kind: 'paused',
        title: since ? t('Updates paused {when}', { when: timeAgo(since, now) }) : t('Updates are paused'),
        words: since
            ? t('Prices and stock are {age} old.', { age: elapsed(since, now) })
            : t('Your store keeps what it has. Nothing new arrives until you resume.'),
        action: 'resume-updates',
    };
}

/**
 * A store that has stopped checking in.
 *
 * @param input The warning's input.
 * @returns The warning, or null.
 */
function storeQuiet({ health, now }: SyncWarningInput): SyncWarning | null {
    const store = health?.store;

    if (!store?.quiet || !store.last_seen_at) return null;

    return {
        kind: 'quiet',
        title: t('Your store has not checked in for {age}', { age: elapsed(store.last_seen_at, now) }),
        words: t('Prices and stock may be falling behind.'),
        action: 'check-connection',
    };
}
