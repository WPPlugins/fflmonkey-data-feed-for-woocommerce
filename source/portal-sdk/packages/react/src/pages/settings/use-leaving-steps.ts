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

import { useState } from 'react';
import { toast } from 'sonner';

import { t } from '../../i18n/index';

import { useCancelPortalBillingMutation } from './billing-api';
import { noPlanEndedNote } from './cancel-model';
import {
    cancelledPlanNote,
    disconnectLockedReason,
    isPlanStepDone,
    planEndsNote,
    removeLockedReason,
    type LeaveProgress,
    type PlanKnowledge,
    type UpdateLeaveProgress,
} from './change-connection-options';
import { useStoreAction } from './use-store-action';

/**
 * The three steps of leaving, each unlocked by the one before.
 *
 * @param planKnowledge How well billing knows the plan.
 * @param isBilled Whether there is a paid plan to cancel.
 * @param endsAt When a plan cancelled for the end of its period ends, from billing; null while it renews.
 * @param progress What was already done on the way out, held by the door so it outlives these steps.
 * @param onProgress Records a step done.
 * @returns Each step's state and action.
 */
export function useLeavingSteps(
    planKnowledge: PlanKnowledge,
    isBilled: boolean,
    endsAt: string | null,
    progress: LeaveProgress,
    onProgress: UpdateLeaveProgress,
) {
    const store = useStoreAction();
    const [cancel, cancelState] = useCancelPortalBillingMutation();
    const { hasVouched, hasRemoved } = progress;
    // Cancelled this visit, or before it: billing's end date survives a reload.
    const cancelledNote = progress.cancelledNote ?? (endsAt ? planEndsNote(endsAt) : null);
    const [typedWord, setTypedWord] = useState('');
    const isPlanDone = isPlanStepDone(planKnowledge, isBilled, cancelledNote !== null, hasVouched);
    const isWordTyped = typedWord.trim().toUpperCase() === 'REMOVE';

    const cancelPlan = async () => {
        try {
            const result = await cancel().unwrap();
            const note = cancelledPlanNote(result);

            if (note === null) {
                toast.warning(noPlanEndedNote(result));
                return;
            }

            onProgress(was => ({ ...was, cancelledNote: note }));
        } catch {
            toast.error(t('Could not cancel the plan. Try again in a moment.'));
        }
    };

    const removeProducts = async () => {
        const outcome = await store.perform('teardown', t('Remove synced products'), 'REMOVE');
        if (outcome.ok) onProgress(was => ({ ...was, hasRemoved: true }));
    };

    return {
        cancelledNote,
        hasVouched,
        vouch: (vouched: boolean) => onProgress(was => ({ ...was, hasVouched: vouched })),
        hasRemoved,
        typedWord,
        typeWord: setTypedWord,
        isPlanDone,
        isWordTyped,
        removeLockedReason: removeLockedReason(planKnowledge, isPlanDone, isWordTyped),
        disconnectLockedReason: disconnectLockedReason(hasRemoved),
        isBusy: store.busyAction !== null || cancelState.isLoading,
        isCancelling: cancelState.isLoading,
        busyAction: store.busyAction,
        cancelPlan,
        removeProducts,
        disconnect: () => store.perform('disconnect', t('Disconnect')),
    };
}
