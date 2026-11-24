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

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';
import { useConfirm } from '../../shared/confirm-dialog';
import {
    useCancelFastBoundSubscriptionMutation,
    useGetFastBoundSubscriptionQuery,
    useKeepFastBoundSubscriptionMutation,
    type FastBoundInterval,
    type FastBoundSubscription,
} from './fastbound-billing-api';
import { SUBSCRIPTION_REFUSALS } from './fastbound-billing-errors';
import { canceledNote, cancelQuestion, isPaidUp, subscriptionKind, type SubscriptionKind } from './fastbound-billing-model';

/** How often the subscription is read while the merchant pays in Stripe's tab. */
export const PAYMENT_POLL_MS = 5_000;

/** How long after Subscribe or Pay now the subscription is read that often. */
export const PAYMENT_WAIT_MS = 10 * 60_000;

/** The add-on loaded: where it stands, the choice and the actions on it. */
export type FastBoundBillingReady = {
    status: 'ready';
    subscription: FastBoundSubscription;
    kind: SubscriptionKind;
    /** Where Subscribe's form posts: signed, for an hour. */
    checkoutUrl: string;
    /** The interval Subscribe's form carries. */
    interval: FastBoundInterval;
    /** Whether a payment was just started in Stripe's tab and the page is reading until it lands. */
    isWaiting: boolean;
    isCanceling: boolean;
    isKeeping: boolean;
    chooseInterval: (interval: FastBoundInterval) => void;
    /** The form or the Pay now link opened Stripe's tab: read until the payment lands. */
    startWaiting: () => void;
    /** Asks what cancelling does, then sets the add-on to end with the period paid. */
    cancel: () => Promise<void>;
    /** Takes a cancellation back, in one click. */
    keep: () => Promise<void>;
};

export type FastBoundBillingState = { status: 'loading' } | { status: 'error'; error: unknown } | FastBoundBillingReady;

/**
 * The website's FastBound add-on: read, and read often while a payment made in Stripe's tab may land; the interval
 * chosen; Cancel and Keep. The FastBound tab and Data Feed's Settings each read it.
 *
 * @returns The subscription's state, loaded or not.
 */
export function useFastBoundBilling(): FastBoundBillingState {
    const [isWaiting, setIsWaiting] = useState(false);
    const [interval, chooseInterval] = useState<FastBoundInterval>('month');
    // Read again on every mount: the FastBound tab and Settings run in two bundles with a store each, so a cancel in
    // one never reaches the other's cache.
    const { currentData, isError, error } = useGetFastBoundSubscriptionQuery(undefined, {
        pollingInterval: isWaiting ? PAYMENT_POLL_MS : 0,
        refetchOnFocus: true,
        refetchOnMountOrArgChange: true,
    });
    const subscription = currentData?.subscription;
    usePaymentWait(isWaiting, setIsWaiting, subscription !== undefined && isPaidUp(subscription));
    const actions = useSubscriptionActions();

    if (isError && !currentData) return { status: 'error', error };
    if (!currentData || !subscription) return { status: 'loading' };

    return {
        status: 'ready',
        subscription,
        kind: subscriptionKind(subscription),
        checkoutUrl: currentData.actions.checkout_url,
        interval,
        isWaiting,
        isCanceling: actions.isCanceling,
        isKeeping: actions.isKeeping,
        chooseInterval,
        startWaiting: () => setIsWaiting(true),
        cancel: () => actions.cancel(subscription),
        keep: actions.keep,
    };
}

/**
 * Ends the wait for a payment: once it lands, saying so, or after PAYMENT_WAIT_MS, so a tab left unpaid does not keep the
 * page reading every few seconds.
 *
 * @param isWaiting Whether the page is waiting.
 * @param setIsWaiting Sets it.
 * @param hasLanded Whether the subscription is paid up now.
 */
function usePaymentWait(isWaiting: boolean, setIsWaiting: (isWaiting: boolean) => void, hasLanded: boolean): void {
    useEffect(() => {
        if (!isWaiting || !hasLanded) return;

        setIsWaiting(false);
        toast.success(t('Payment received. FastBound is on.'));
    }, [isWaiting, hasLanded, setIsWaiting]);

    useEffect(() => {
        if (!isWaiting) return;

        const timer = setTimeout(() => setIsWaiting(false), PAYMENT_WAIT_MS);

        return () => clearTimeout(timer);
    }, [isWaiting, setIsWaiting]);
}

/**
 * Cancel once the merchant agrees, and Keep, each saying how it went.
 *
 * @returns The two actions, and whether each is out.
 */
function useSubscriptionActions() {
    const [cancelSubscription, cancelState] = useCancelFastBoundSubscriptionMutation();
    const [keepSubscription, keepState] = useKeepFastBoundSubscriptionMutation();
    const confirm = useConfirm();

    const cancel = async (subscription: FastBoundSubscription) => {
        if (!(await confirm(cancelQuestion(subscription)))) return;

        try {
            const answer = await cancelSubscription().unwrap();
            toast.success(canceledNote(answer.subscription));
        } catch (refusal) {
            toast.error(explainFailure(refusal, t('FastBound could not be canceled. Try again in a moment.'), SUBSCRIPTION_REFUSALS));
        }
    };

    const keep = async () => {
        try {
            await keepSubscription().unwrap();
            toast.success(t('Kept. FastBound renews as usual.'));
        } catch (refusal) {
            toast.error(explainFailure(refusal, t('FastBound could not be kept. Try again in a moment.'), SUBSCRIPTION_REFUSALS));
        }
    };

    return { cancel, keep, isCanceling: cancelState.isLoading, isKeeping: keepState.isLoading };
}
