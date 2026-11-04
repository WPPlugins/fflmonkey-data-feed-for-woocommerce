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

import { t } from '../../i18n/index';
import { withStoreCounts } from '../../lib/import-figure';
import { useImportFigure } from '../../lib/use-import-figure';
import { useTick } from '../inventory/use-tick';

import { useGetPortalBillingQuery } from './billing-api';
import { HEALTH_POLL_MS, useGetStoreHealthQuery } from './health-api';
import { isPrimaryShown } from './store-health-model';
import { useStoreAction } from './use-store-action';
import { useUpdatesPause } from './use-updates-pause';
import { storeVerdict, type VerdictAction } from './verdict';

/** How often the verdict's "4 minutes ago" is worked out again. */
const CLOCK_TICK_MS = 30_000;

/**
 * The top of Settings: the verdict, the one thing to do about it, and pausing or resuming updates.
 *
 * @returns The verdict, what the backend knows, and the handlers for its buttons.
 */
export function useStoreHealthPanel() {
    useTick(CLOCK_TICK_MS);
    const store = useStoreAction();
    const health = useGetStoreHealthQuery(undefined, { pollingInterval: HEALTH_POLL_MS, skipPollingIfUnfocused: true });
    const billing = useGetPortalBillingQuery();
    const pause = useUpdatesPause();
    const { figure } = useImportFigure();

    const verdict = storeVerdict({
        facts: store.isReady && store.facts ? { ...store.facts, sync: withStoreCounts(store.facts.sync, figure) } : null,
        health: health.currentData,
        healthLoading: health.isLoading,
        subscription: billing.currentData?.subscription,
        now: Date.now(),
    });

    const primary = verdict.action;

    const run = (action: VerdictAction) => {
        if (action === 'check-connection') void store.perform('test', t('Connection test'));
    };

    return {
        verdict,
        health: health.currentData,
        isPaused: health.currentData?.updates.paused === true,
        isWorking: store.busyAction !== null || pause.isSaving,
        busyAction: store.busyAction,
        primary,
        isPrimaryShown: isPrimaryShown(primary, store.can),
        manageUrl: billing.currentData?.actions.manage_url,
        run,
        pauseUpdates: () => pause.setPaused(true),
        resumeUpdates: () => pause.setPaused(false),
    };
}
