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

import { api } from '../../redux/api';

/** Where the add-on's subscription stands. */
export type FastBoundSubscriptionStatus = 'none' | 'active' | 'past_due' | 'unpaid' | 'ended';

/** How often the add-on is billed. */
export type FastBoundInterval = 'month' | 'year';

/** The FastBound add-on of the licence, as the backend reports it. Money is decimal strings, times ISO 8601. */
export type FastBoundSubscription = {
    /** Whether the licence holds FastBound now: paid up, failing short of the day it stops, or given free. */
    entitled: boolean;
    status: FastBoundSubscriptionStatus;
    interval: FastBoundInterval | null;
    renews_at: string | null;
    ends_at: string | null;
    cancel_at_period_end: boolean;
    past_due_since: string | null;
    /** While past due: when FastBound stops unless the payment is made. */
    stops_at: string | null;
    /** While a payment is owed: when the add-on is canceled for good. */
    cancels_at: string | null;
    /** Stripe's page for the invoice owed, while one is owed. */
    payment_url: string | null;
    stopped_at: string | null;
    free: boolean;
    free_granted_at: string | null;
    can_subscribe: boolean;
    can_cancel: boolean;
    can_keep: boolean;
    prices: Record<FastBoundInterval, string>;
    currency: string;
};

/** What `GET /data-feed/fastbound/subscription` answers: the add-on, and where Subscribe's form posts. */
export type FastBoundSubscriptionPayload = {
    subscription: FastBoundSubscription;
    /** `checkout_url` is signed and lasts an hour; the form posted to it opens Stripe in a new tab. */
    actions: { checkout_url: string };
};

/** The add-on's subscription, which a refusal for want of it shows has changed since the screen read it. */
export const FASTBOUND_SUBSCRIPTION_TAG = { type: 'FastBound' as const, id: 'SUBSCRIPTION' };

const subscriptionApi = api.enhanceEndpoints({ addTagTypes: ['FastBound'] }).injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getFastBoundSubscription: build.query<FastBoundSubscriptionPayload, void>({
            query: () => ({ url: '/data-feed/fastbound/subscription' }),
            providesTags: [FASTBOUND_SUBSCRIPTION_TAG],
        }),

        // A cancel and a keep each answer the subscription as Stripe now has it, shown at once in place of the page's.
        cancelFastBoundSubscription: build.mutation<{ subscription: FastBoundSubscription }, void>({
            query: () => ({ url: '/data-feed/fastbound/subscription/cancel', method: 'POST' }),
            onQueryStarted: async (_arg, { dispatch, queryFulfilled }) => {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(subscriptionApi.util.updateQueryData('getFastBoundSubscription', undefined, payload => ({ ...payload, subscription: data.subscription })));
                } catch {
                    // Refused: the caller says why, and the subscription is as it was.
                }
            },
        }),

        keepFastBoundSubscription: build.mutation<{ subscription: FastBoundSubscription }, void>({
            query: () => ({ url: '/data-feed/fastbound/subscription/keep', method: 'POST' }),
            onQueryStarted: async (_arg, { dispatch, queryFulfilled }) => {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(subscriptionApi.util.updateQueryData('getFastBoundSubscription', undefined, payload => ({ ...payload, subscription: data.subscription })));
                } catch {
                    // Refused: the caller says why, and the subscription is as it was.
                }
            },
        }),
    }),
});

export const { useGetFastBoundSubscriptionQuery, useCancelFastBoundSubscriptionMutation, useKeepFastBoundSubscriptionMutation } = subscriptionApi;
