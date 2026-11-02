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

import { useHost } from '../../host/context';
import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';
import { useConfirm } from '../../shared/confirm-dialog';
import { useOwnWebsite } from '../license/use-own-website';

import {
    useCancelPortalBillingMutation,
    useGetPortalBillingQuery,
    type BillingPlanOption,
    type PortalBillingResponse,
    type PortalSubscription,
} from './billing-api';
import { cancelPlanQuestion, planCancelledNote } from './plan-card-model';
import { useAccountSignInLink, type AccountSignInLink } from './use-account-sign-in-link';
import { useStripeCatchUp } from './use-stripe-catch-up';

export type PlanCardReady = {
    status: 'ready';
    subscription: PortalSubscription;
    plans: BillingPlanOption[];
    arePlansConfigured: boolean;
    actions: PortalBillingResponse['actions'];
    /** The plan slug the Subscribe form carries. */
    plan: string | null;
    isPaymentFailing: boolean;
    isChoosing: boolean;
    note: string | null;
    isCancelling: boolean;
    /** "Licences and invoices": the account, opened signed in. */
    accountLink: AccountSignInLink;
    startChoosing: () => void;
    choosePlan: (slug: string) => void;
    cancelPlan: () => Promise<void>;
};

export type PlanCardState = { status: 'loading' } | { status: 'error' } | PlanCardReady;

/**
 * The Plan card's state: what the store is on, the plan being chosen, and the one thing to do.
 *
 * @returns The card's state, loaded or not.
 */
export function usePlanCard(): PlanCardState {
    const { apiBase } = useHost();
    const isOwnWebsite = useOwnWebsite();
    const accountLink = useAccountSignInLink(apiBase, isOwnWebsite);
    const billing = useGetPortalBillingQuery();
    const [isChoosing, setIsChoosing] = useState(false);
    const [chosenPlan, setChosenPlan] = useState<string | null>(null);
    const planActions = usePlanActions();
    useStripeCatchUp(billing.currentData?.subscription.billing_status ?? null);

    if (billing.isFetching && !billing.currentData) {
        return { status: 'loading' };
    }

    if (billing.isError || !billing.currentData) {
        return { status: 'error' };
    }

    const { subscription, plans, plans_configured: arePlansConfigured, actions } = billing.currentData;
    const billingStatus = subscription.billing_status;

    return {
        status: 'ready',
        subscription,
        plans,
        arePlansConfigured,
        actions,
        plan: chosenPlan ?? plans[0]?.slug ?? null,
        isPaymentFailing: billingStatus === 'past_due' || billingStatus === 'unpaid',
        isChoosing,
        note: planActions.note,
        isCancelling: planActions.isCancelling,
        accountLink,
        startChoosing: () => setIsChoosing(true),
        choosePlan: setChosenPlan,
        cancelPlan: () => planActions.cancelPlan(subscription),
    };
}

/**
 * Cancelling after a confirmation, leaving a note.
 *
 * @returns The note, the cancel and whether it is running.
 */
function usePlanActions() {
    const [cancel, cancelState] = useCancelPortalBillingMutation();
    const confirm = useConfirm();
    const isOwnWebsite = useOwnWebsite();
    const { platform } = useHost();
    const [note, setNote] = useState<string | null>(null);

    const cancelPlan = async (subscription: PortalSubscription) => {
        const isConfirmed = await confirm(cancelPlanQuestion(subscription, isOwnWebsite, platform));

        if (!isConfirmed) return;

        try {
            const result = await cancel().unwrap();
            setNote(planCancelledNote(result));
        } catch (failure) {
            toast.error(explainFailure(failure, t('Could not cancel. Try again in a moment.')));
        }
    };

    return {
        note,
        isCancelling: cancelState.isLoading,
        cancelPlan,
    };
}
