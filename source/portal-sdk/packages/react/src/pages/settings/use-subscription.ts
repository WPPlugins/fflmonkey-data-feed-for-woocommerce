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

import type { PortalHost } from '../../../../core/src/index';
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
    useKeepPortalBillingMutation,
    type BillingPlanOption,
    type PortalBillingResponse,
    type PortalSubscription,
} from './billing-api';
import { whenItEnds } from './billing-format';
import { canCancelPlan } from './cancel-model';
import { cancelPlanQuestion } from './plan-card-model';
import { cancellationNote } from './subscription-model';
import { useAccountSignInLink, type AccountSignInLink } from './use-account-sign-in-link';
import { useStripeCatchUp } from './use-stripe-catch-up';

export type SubscriptionReady = {
    status: 'ready';
    apiBase: string;
    /** A store's own website, which loses its API keys when the plan ends and has no WordPress to stay in. */
    isOwnWebsite: boolean;
    /** The platform whose admin shows the screen, which names where the settings stay. */
    platform: PortalHost['platform'];
    /** A store's plugin shows the screen with a portal token, which it holds only while the store is connected. */
    isConnected: boolean;
    subscription: PortalSubscription;
    plans: BillingPlanOption[];
    arePlansConfigured: boolean;
    actions: PortalBillingResponse['actions'];
    /** The free days a plan offering the trial starts with for this licence, 0 for none. */
    trialDays: number;
    /** The plan slug the Subscribe form carries. */
    plan: string | null;
    note: string | null;
    /** What ending the plan does to this store, in its product's and its platform's words. */
    consequence: string;
    /** Whether Cancel is offered: only while a trial or a paid subscription runs at Stripe and is not set to end. */
    canCancel: boolean;
    isCancelling: boolean;
    /** Whether "Keep my subscription" is on its way to Stripe. */
    isKeeping: boolean;
    /** "Invoices and other licences": the account, opened signed in. */
    accountLink: AccountSignInLink;
    choosePlan: (slug: string) => void;
    /** Asks in a window what cancelling does, then cancels when the merchant agrees. */
    cancelSubscription: () => Promise<void>;
    /** Takes back a cancellation that has not happened yet, in one click: the plan renews again. */
    keepSubscription: () => Promise<void>;
};

export type SubscriptionState = { status: 'loading' } | { status: 'error' } | SubscriptionReady;

/**
 * The plan's state: what billing says, the plan chosen, and the cancel asked in a window. While the plan waits on Stripe, the
 * screen asks Stripe by itself (useStripeCatchUp).
 *
 * @returns The plan's state, loaded or not.
 */
export function useSubscription(): SubscriptionState {
    const { apiBase, auth, platform } = useHost();
    const isOwnWebsite = useOwnWebsite();
    const { currentData, isFetching, isError } = useGetPortalBillingQuery();
    const [chosenPlan, setChosenPlan] = useState<string | null>(null);
    const billingActions = useBillingActions(isOwnWebsite, platform);
    const accountLink = useAccountSignInLink(apiBase, isOwnWebsite);
    useStripeCatchUp(currentData?.subscription.billing_status ?? null);

    if (isFetching && !currentData) {
        return { status: 'loading' };
    }

    if (isError || !currentData) {
        return { status: 'error' };
    }

    const { subscription, plans, plans_configured: arePlansConfigured, actions } = currentData;

    return {
        status: 'ready',
        apiBase,
        isOwnWebsite,
        platform,
        isConnected: auth !== undefined,
        subscription,
        plans,
        arePlansConfigured,
        actions,
        trialDays: currentData.trial_days ?? 0,
        plan: chosenPlan ?? plans[0]?.slug ?? null,
        note: billingActions.note,
        consequence: whenItEnds(subscription.product, isOwnWebsite, platform),
        canCancel: canCancelPlan(subscription),
        isCancelling: billingActions.isCancelling,
        isKeeping: billingActions.isKeeping,
        accountLink,
        choosePlan: setChosenPlan,
        cancelSubscription: () => billingActions.cancelSubscription(subscription),
        keepSubscription: billingActions.keepSubscription,
    };
}

/**
 * Cancelling once the window is agreed to, saying what came back in a note, and keeping a cancelled plan in one click.
 *
 * @param isOwnWebsite Whether the store is its own website, which words what it loses.
 * @param platform The platform whose admin shows the screen, which words what it loses.
 * @returns The note, the cancel, the keep and whether each is running.
 */
function useBillingActions(isOwnWebsite: boolean, platform: PortalHost['platform']) {
    const [cancel, cancelState] = useCancelPortalBillingMutation();
    const [keep, keepState] = useKeepPortalBillingMutation();
    const confirm = useConfirm();
    const [note, setNote] = useState<string | null>(null);

    const cancelSubscription = async (subscription: PortalSubscription) => {
        const isConfirmed = await confirm(cancelPlanQuestion(subscription, isOwnWebsite, platform));

        if (!isConfirmed) return;

        setNote(null);
        try {
            const result = await cancel().unwrap();
            setNote(cancellationNote(result, subscription.product, isOwnWebsite, platform));
        } catch (failure) {
            toast.error(explainFailure(failure, t('Could not cancel. Try again in a moment.')));
        }
    };

    const keepSubscription = async () => {
        setNote(null);
        try {
            const result = await keep().unwrap();

            if (result.kept) {
                toast.success(t('Kept. Your subscription renews as usual.'));

                return;
            }

            // Not set to end any more (a screen older than the plan's state): the refetch redraws the row.
            if (result.reason === 'not_ending') return;

            toast.error(t('Could not keep your subscription. Try again in a moment.'));
        } catch (failure) {
            toast.error(explainFailure(failure, t('Could not keep your subscription. Try again in a moment.')));
        }
    };

    return {
        note,
        isCancelling: cancelState.isLoading,
        cancelSubscription,
        isKeeping: keepState.isLoading,
        keepSubscription,
    };
}
