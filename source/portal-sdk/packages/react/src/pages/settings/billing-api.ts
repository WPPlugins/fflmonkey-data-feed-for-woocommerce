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

/** One plan the licence's product offers. */
export type BillingPlanOption = {
    slug: string;
    name: string;
    amount_cents: number;
    currency: string;
    interval: string;
    /** What this plan costs over a year, so intervals compare like for like. */
    annualised_cents: number;
    /** Never negative. */
    annual_saving_cents: number;
    /** Whether this plan's checkout starts with the free trial, for a licence that can still have one. */
    offers_trial?: boolean;
    /** The days that trial lasts when no rule refuses it, 0 on a plan with none. */
    offered_days?: number;
};

/** The licence's subscription as `/billing` answers it. */
export type PortalSubscription = {
    license_id: string;
    license_name: string;
    product: string;
    license_status: string;

    /** Null when never subscribed, which is not an error. */
    billing_status: string | null;
    trial_ends_at: string | null;
    current_period_end: string | null;
    past_due_since: string | null;
    /**
     * When the plan ends instead of renewing: set once it is cancelled for the end of its period, which leaves
     * `billing_status` at `active` until then. Null while it renews. Absent from a backend older than the field, which
     * reads as renewing.
     */
    ends_at?: string | null;
    /** When the free access a beta code gives ends; null with none, and absent from an older backend. */
    free_access_ends_at?: string | null;
    /** Free access running now, from a code or an operator, and when it ends (null for no end); null without, absent from an older backend. */
    free_access?: { ends_at: string | null } | null;

    plan: {
        name: string;
        amount_cents: number;
        currency: string;
        interval: string;
    } | null;

    can_subscribe: boolean;
    can_manage: boolean;
};

export type PortalBillingResponse = {
    subscription: PortalSubscription;
    plans: BillingPlanOption[];
    plans_configured: boolean;
    /** The free days a plan offering the trial would start with for this licence, 0 for none. Absent from an older backend. */
    trial_days?: number;

    /** Where the two Stripe forms post: signed by the server, never built here. */
    actions: {
        checkout_url: string;
        manage_url: string;
    };
};

/** A Stripe URL the caller opens in a new top-level tab. */
export type StripeUrlResponse = { url: string; open_in: 'new_tab' };

/**
 * What `/billing/cancel` answers. `reason` says what happened: `ended_now` (a trial), `ends_at_period_end` (a paid
 * period), `never_started` (an unpaid checkout, discarded), `already_cancelled`, `checkout_completed` (the checkout was
 * paid first, so nothing was cancelled), or `checkout_still_open` (a newer checkout is still open, so nothing was
 * cancelled).
 */
export type PortalCancelResult = {
    cancelled: boolean;
    immediate: boolean;
    status: string;
    ends_at: string | null;
    reason: string;
};

/**
 * What `/billing/keep` answers. `reason` says what happened: `kept` (it renews again), `still_ending` (Stripe answered
 * but still ends it), or `not_ending` (it was not set to end, so nothing was asked).
 */
export type PortalKeepResult = {
    kept: boolean;
    status: string;
    ends_at: string | null;
    reason: 'kept' | 'still_ending' | 'not_ending';
};

/** The account page a sign-in link lands on: the billing page, or the page making this store an API key. */
export type AccountSignInDestination = 'billing' | 'api_keys';

/** What `/account/sign-in-link` is asked: the page the link lands on. */
export type AccountSignInLinkRequest = { destination: AccountSignInDestination };

/** What `/account/sign-in-link` answers: a single-use address that signs the merchant in to the account, and when it lapses. */
export type AccountSignInLinkResponse = { url: string; expires_at: string };

const billingApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getPortalBilling: build.query<PortalBillingResponse, void>({
            query: () => ({ url: '/billing' }),
            providesTags: [{ type: 'Billing' as const, id: 'SELF' }],
        }),

        startPortalCheckout: build.mutation<StripeUrlResponse, { plan?: string }>({
            query: ({ plan }) => ({
                url: '/billing/checkout',
                method: 'POST',
                data: plan ? { plan } : {},
            }),
        }),

        openPortalBillingPortal: build.mutation<StripeUrlResponse, void>({
            query: () => ({ url: '/billing/portal', method: 'POST' }),
        }),

        refreshPortalBilling: build.mutation<Record<string, unknown>, void>({
            query: () => ({ url: '/billing/refresh', method: 'POST' }),
            invalidatesTags: [{ type: 'Billing' as const, id: 'SELF' }],
        }),

        cancelPortalBilling: build.mutation<PortalCancelResult, void>({
            query: () => ({ url: '/billing/cancel', method: 'POST' }),
            invalidatesTags: [{ type: 'Billing' as const, id: 'SELF' }, { type: 'License' as const, id: 'CURRENT' }],
        }),

        keepPortalBilling: build.mutation<PortalKeepResult, void>({
            query: () => ({ url: '/billing/keep', method: 'POST' }),
            invalidatesTags: [{ type: 'Billing' as const, id: 'SELF' }, { type: 'License' as const, id: 'CURRENT' }],
        }),

        requestAccountSignInLink: build.mutation<AccountSignInLinkResponse, AccountSignInLinkRequest>({
            query: ({ destination }) => ({ url: '/account/sign-in-link', method: 'POST', data: { destination } }),
        }),
    }),
});

export const {
    useGetPortalBillingQuery,
    useStartPortalCheckoutMutation,
    useOpenPortalBillingPortalMutation,
    useRefreshPortalBillingMutation,
    useCancelPortalBillingMutation,
    useKeepPortalBillingMutation,
    useRequestAccountSignInLinkMutation,
} = billingApi;
