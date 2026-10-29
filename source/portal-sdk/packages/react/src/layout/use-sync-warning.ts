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
import { useTick } from '../pages/inventory/use-tick';
import { useGetLicenseQuery, type PortalLicense } from '../pages/license/api';
import { HEALTH_POLL_MS, useGetStoreHealthQuery } from '../pages/settings/health-api';
import { resumeStore } from '../pages/settings/resume-store';
import { useFeedCard } from '../pages/settings/use-feed-card';
import { useStoreAction } from '../pages/settings/use-store-action';
import { useUpdatesPause } from '../pages/settings/use-updates-pause';
import { useIsSyncWarningShown } from './shell-context';
import { syncWarning, type SyncWarning, type SyncWarningKind } from './sync-warning-model';

/** How often the warning's "2 days ago" is worked out again. */
const CLOCK_TICK_MS = 30_000;

/**
 * The warning above the Data Feed tabs, from the licence's status and the backend's health.
 *
 * @param licenseStatus The licence's status.
 * @returns The warning, or null when prices and stock are flowing.
 */
export function useSyncWarning(licenseStatus: PortalLicense['status']): SyncWarning | null {
    useTick(CLOCK_TICK_MS);
    const health = useGetStoreHealthQuery(undefined, { pollingInterval: HEALTH_POLL_MS, skipPollingIfUnfocused: true });

    return syncWarning({ licenseStatus, health: health.currentData, now: Date.now() });
}

/**
 * Which warning the shell is showing above the open screen, so the screen need not repeat it.
 *
 * @returns The kind of warning on show, or null when the shell draws none.
 */
export function useShownSyncWarningKind(): SyncWarningKind | null {
    const isShown = useIsSyncWarningShown();
    const license = useGetLicenseQuery(undefined, { skip: !isShown });
    const health = useGetStoreHealthQuery(undefined, { skip: !isShown });
    const licenseStatus = license.currentData?.license.status;

    if (!isShown || licenseStatus === undefined) return null;

    return syncWarning({ licenseStatus, health: health.currentData, now: Date.now() })?.kind ?? null;
}

/**
 * The warning's two buttons: resume, as Settings' Resume does (updates, then an import that waits), and test the
 * connection when the store can.
 *
 * @returns Whether the store can test its connection, whether an action is running, and the handlers.
 */
export function useSyncWarningActions() {
    const store = useStoreAction();
    const pause = useUpdatesPause();
    const feed = useFeedCard();

    return {
        isTestable: store.can('test') && store.facts?.can_call_backend === true,
        isWorking: store.busyAction !== null || pause.isSaving,
        resumeUpdates: () => void resumeStore(true, () => pause.setPaused(false), feed),
        checkConnection: () => void store.perform('test', t('Connection test')),
    };
}
