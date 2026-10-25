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
 * The top of Settings: the verdict, the one thing to do about it, and the pause.
 *
 * @returns The verdict, what the backend knows, and the handlers for its buttons.
 */
export function useStoreHealthPanel() {
    useTick(CLOCK_TICK_MS);
    const store = useStoreAction();
    const health = useGetStoreHealthQuery(undefined, { pollingInterval: HEALTH_POLL_MS, skipPollingIfUnfocused: true });
    const billing = useGetPortalBillingQuery();
    const pause = useUpdatesPause();

    const verdict = storeVerdict({
        facts: store.isReady ? store.facts : null,
        health: health.currentData,
        healthLoading: health.isLoading,
        subscription: billing.currentData?.subscription,
        now: Date.now(),
    });

    const primary = verdict.action;

    const run = (action: VerdictAction) => {
        switch (action) {
            case 'resume-updates':
                return void pause.setPaused(false);
            case 'resume-import':
                return void store.perform('resume', t('Resume'));
            case 'restart-import':
                return void store.perform('resume', t('Restart'));
            case 'start-import':
                return void store.perform('start', t('Start'));
            case 'check-connection':
                return void store.perform('test', t('Connection test'));
            case 'update-card':
                return;
        }
    };

    return {
        verdict,
        health: health.currentData,
        isPaused: health.currentData?.updates.paused === true,
        isWorking: store.busyAction !== null || pause.isSaving,
        busyAction: store.busyAction,
        primary,
        isPrimaryShown: isPrimaryShown(primary, store.can),
        isTestable: store.can('test') && store.facts?.can_call_backend === true,
        manageUrl: billing.currentData?.actions.manage_url,
        run,
        pauseUpdates: () => void pause.setPaused(true),
        resumeUpdates: () => void pause.setPaused(false),
    };
}
