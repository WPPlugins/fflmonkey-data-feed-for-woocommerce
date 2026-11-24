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
import { failureCode } from '../../lib/request-failure';
import { FASTBOUND_SUBSCRIPTION_TAG } from '../settings/fastbound-billing-api';

/** The connection's state as the backend reports it. */
export type FastBoundStatus = 'active' | 'auth_failed' | 'error';

/** What the last successful sync did. Counts are of firearms or UPCs as named. */
export type FastBoundSummary = {
    available_items: number;
    counted_items: number;
    used_excluded: number;
    upcs: number;
    rows_created: number;
    rows_updated: number;
    rows_zeroed: number;
    skipped_no_upc: number;
    skipped_invalid_upc: number;
    skipped_needs_price: number;
    skipped_managed_elsewhere: number;
    /** This run would have zeroed a large share of rows, so it held that back once. */
    large_drop_held: boolean;
    duration_ms: number;
    /** Firearms left out by the acquire types and locations chosen; absent from a backend older than the field. */
    excluded_by_choice?: number;
};

/** Whether FastBound's webhook reaches the backend; only the merchant's Turn on sets up a `failed`, `disabled` or `missing` one again. */
export type FastBoundLiveUpdatesStatus = 'off' | 'pending' | 'on' | 'failed' | 'disabled' | 'missing';

/** Live updates: FastBound tells the backend of a change, which reads the account again within about a minute. */
export type FastBoundLiveUpdates = {
    status: FastBoundLiveUpdatesStatus;
    last_event_at: string | null;
    /** A sentence for the merchant; null while `on` or `pending`. */
    message: string | null;
};

/** The store's FastBound connection; the API key never comes back, only its last four. */
export type FastBoundConnection = {
    account_number: string;
    api_key_last_four: string;
    include_used: boolean;
    /** `auth_failed`: FastBound refused the credentials; scheduled syncs skip the store until they are saved again. */
    status: FastBoundStatus;
    last_attempt_at: string | null;
    last_success_at: string | null;
    /** A sentence the merchant can act on, written by the backend. */
    last_error: string | null;
    summary: FastBoundSummary | null;
    /** How many in-house rows have source `fastbound`; absent from a backend older than the field. */
    managed_items?: number;
    /** FastBound's name for the account, read when it was connected. The fields from here on are absent from a backend older than them. */
    account_name?: string | null;
    /** The FastBound user the backend sets up live updates under; null on a connection made before the screen asked for one. */
    audit_user_email?: string | null;
    /** The acquire types whose firearms are listed; null is all of them. */
    acquire_types?: string[] | null;
    /** The locations whose firearms are listed; `""` is no location, null is all of them. */
    locations?: string[] | null;
    live_updates?: FastBoundLiveUpdates;
};

/** What `GET /data-feed/fastbound` answers. */
export type FastBoundPayload = {
    connected: boolean;
    connection: FastBoundConnection | null;
    sync_every_minutes: number;
    /** The public page that says where a store finds its account number and API key. */
    docs_url: string;
};

/** The save's body; `api_key` is required to connect and optional afterwards (left out keeps the stored one), and so is each choice. */
export type SaveFastBoundBody = {
    account_number: string;
    api_key?: string;
    include_used: boolean;
    /** Checked against the account's users on the server, never trusted from here. */
    audit_user_email?: string;
    acquire_types?: string[] | null;
    locations?: string[] | null;
};

/** The check's body; a blank or absent key means the one the backend has stored. */
export type CheckFastBoundBody = { account_number: string; api_key?: string };

/** One of the account's enabled FastBound users; `name` is the email when FastBound has no name for them. */
export type FastBoundUser = { email: string; name: string };

/** What the check found in the account; unlike the connection's newer fields, every one is always sent. */
export type FastBoundCheck = {
    /** `name`, `ffl_number` and `items_in_inventory` are null when FastBound's answer has none. */
    account: { number: string; name: string | null; ffl_number: string | null; items_in_inventory: number | null };
    /** Enabled and unexpired users only, sorted by name. */
    users: FastBoundUser[];
    /** As FastBound lists them. */
    acquire_types: string[];
    /** The ones to start ticked: all but repairs, pawns and personal firearms, decided by the backend. */
    suggested_acquire_types: string[];
    /** As FastBound lists them; empty when the account has none. */
    locations: string[];
};

/** Which stored connection's account to read the lists of: the key's last four tell a new key from the old one. */
export type AccountListsArgument = { account_number: string; key_last_four: string };

/** What Disconnect did: `webhook_removed` is null when there was no webhook, false when FastBound kept it (`webhook_name` names it). */
export type DisconnectFastBoundAnswer = {
    zeroed: number;
    webhook_removed?: boolean | null;
    webhook_name?: string | null;
};

/** The add-on's subscription, which a refusal for want of it shows has changed since the page read it. */
export const SUBSCRIPTION_TAG = FASTBOUND_SUBSCRIPTION_TAG;

/** What a successful save, sync or disconnect changes: the connection. */
const CHANGED = [{ type: 'FastBound' as const, id: 'CONNECTION' }];

/**
 * What a check, save, Turn on or sync changes: the connection when it worked, the subscription when it was refused for
 * want of the add-on, else nothing.
 *
 * @param error What the request failed with, or undefined when it worked.
 * @param changed What a success changes.
 * @returns The tags to read again.
 */
function changedBy(error: unknown, changed: typeof CHANGED) {
    if (!error) return changed;

    return failureCode(error) === 'fastbound_not_subscribed' ? [SUBSCRIPTION_TAG] : [];
}

/** FastBound's endpoints, with its own cache tag. */
export const fastBoundApi = api.enhanceEndpoints({ addTagTypes: ['FastBound'] }).injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getFastBound: build.query<FastBoundPayload, void>({
            query: () => ({ url: '/data-feed/fastbound' }),
            providesTags: [{ type: 'FastBound', id: 'CONNECTION' }],
        }),

        // A mutation though it changes nothing: a query would keep its
        // arguments, the API key among them, in the store's cache. Nothing is
        // reloaded after it.
        checkFastBound: build.mutation<FastBoundCheck, CheckFastBoundBody>({
            query: body => ({ url: '/data-feed/fastbound/check', method: 'POST', data: body }),
            invalidatesTags: (_result, error) => changedBy(error, []),
        }),

        // The check, with the stored key: the account's users, acquire types and
        // locations, which the page shows as switches. A query, since it carries
        // no key: kept while the page shows, read again for a new account or key.
        getFastBoundAccountLists: build.query<FastBoundCheck, AccountListsArgument>({
            query: ({ account_number: accountNumber }) => ({
                url: '/data-feed/fastbound/check',
                method: 'POST',
                data: { account_number: accountNumber },
            }),
            onQueryStarted: async (_argument, { dispatch, queryFulfilled }) => {
                try {
                    await queryFulfilled;
                } catch (refusal) {
                    const error = (refusal as { error?: unknown }).error;

                    if (failureCode(error) === 'fastbound_not_subscribed') dispatch(fastBoundApi.util.invalidateTags([SUBSCRIPTION_TAG]));
                }
            },
        }),

        saveFastBound: build.mutation<FastBoundPayload, SaveFastBoundBody>({
            query: body => ({ url: '/data-feed/fastbound', method: 'PUT', data: body }),
            invalidatesTags: (_result, error) => changedBy(error, CHANGED),
            onQueryStarted: async (_body, { dispatch, queryFulfilled }) => {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(fastBoundApi.util.updateQueryData('getFastBound', undefined, () => data));
                } catch {
                    // Refused: the caller says why, and the connection is as it was.
                }
            },
        }),

        // Turn on: the answer (live updates `pending`) is shown at once, as
        // the save's is.
        turnOnFastBoundLiveUpdates: build.mutation<FastBoundPayload, void>({
            query: () => ({ url: '/data-feed/fastbound/live-updates', method: 'POST' }),
            invalidatesTags: (_result, error) => changedBy(error, []),
            onQueryStarted: async (_arg, { dispatch, queryFulfilled }) => {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(fastBoundApi.util.updateQueryData('getFastBound', undefined, () => data));
                } catch {
                    // Refused: the caller says why, and live updates are as they were.
                }
            },
        }),

        syncFastBound: build.mutation<FastBoundPayload, void>({
            query: () => ({ url: '/data-feed/fastbound/sync', method: 'POST' }),
            invalidatesTags: (_result, error) => changedBy(error, CHANGED),
        }),

        disconnectFastBound: build.mutation<DisconnectFastBoundAnswer, void>({
            query: () => ({ url: '/data-feed/fastbound', method: 'DELETE' }),
            invalidatesTags: (_result, error) => (error ? [] : CHANGED),
        }),
    }),
});

export const {
    useGetFastBoundQuery,
    useGetFastBoundAccountListsQuery,
    useCheckFastBoundMutation,
    useSaveFastBoundMutation,
    useTurnOnFastBoundLiveUpdatesMutation,
    useSyncFastBoundMutation,
    useDisconnectFastBoundMutation,
} = fastBoundApi;
