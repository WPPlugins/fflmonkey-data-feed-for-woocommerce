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

export type DistributorRow = {
    slug: string;
    name: string;
    capabilities: Record<string, unknown>;
    enabled: boolean;
    /** Marketing one-liner from distributor_metadata config. */
    description: string | null;
    /** Distributor's public website URL. */
    website_url: string | null;
    /** Logo asset path under /distributors/, e.g. '/distributors/rsr_logo.png'. */
    logo_url: string | null;
    /** What this distributor calls its credentials, declared by its adapter; empty when it declares none. */
    credential_fields: CredentialFieldDto[];
    /** The last hourly probe of the distributor with our own credentials; null if never probed. */
    health: { ok: boolean; status: string; checked_at: string } | null;
};

export type DistributorsIndexPayload = {
    distributors: DistributorRow[];
    selected_order: string[];
};

export type DistributorAccountRow = {
    distributor_slug: string | null;
    is_active: boolean;
    credentials_invalid: boolean;
    credentials_validated_at: string | null;
    has_credentials: boolean;
};

/** One credential a distributor expects, named by its adapter. */
export type CredentialFieldDto = {
    key: string;
    label: string;
    secret: boolean;
    hint: string | null;
};

/** Per-distributor catalog analytics (global, shared catalog). */
export type DistributorStatRow = {
    slug: string;
    name: string;
    /** Distributor SKUs carried (all + currently-stocked). */
    offers: number;
    active_offers: number;
    /** Canonical products this distributor's offers are matched to. */
    products: number;
    /** Offers whose image fetch has been attempted (progress signal). */
    images_attempted: number;
    /** Raw distributor images downloaded to the transient pool. */
    raw_images: number;
    raw_bytes: number;
    /** Canonical (served) product images this distributor sourced. */
    product_images: number;
    product_bytes: number;
    last_seen_at: string | null;
    /** Enabled for THIS license (per-license, not cached). */
    enabled: boolean;
};

const distributorsApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getDistributors: build.query<DistributorsIndexPayload, void>({
            query: () => ({ url: '/data-feed/distributors' }),
            providesTags: [{ type: 'Distributor', id: 'LIST' }],
        }),

        getDistributorAccounts: build.query<{ accounts: DistributorAccountRow[] }, void>({
            query: () => ({ url: '/data-feed/distributors/accounts' }),
            providesTags: result =>
                result
                    ? [
                          ...result.accounts.map(account => ({
                              type: 'DistributorAccount' as const,
                              id: account.distributor_slug ?? 'unknown',
                          })),
                          { type: 'DistributorAccount' as const, id: 'LIST' },
                      ]
                    : [{ type: 'DistributorAccount' as const, id: 'LIST' }],
        }),

        /** Connect or update: checks the credentials with the distributor, stores them and selects it. */
        upsertDistributorAccount: build.mutation<
            { account: DistributorAccountRow; verified: boolean; selected_order: string[] },
            { slug: string; credentials: Record<string, string> }
        >({
            query: ({ slug, credentials }) => ({
                url: `/data-feed/distributors/accounts/${slug}`,
                method: 'PUT',
                data: { credentials },
            }),
            invalidatesTags: (_result, error, { slug }) => error ? [] : [
                { type: 'DistributorAccount', id: slug },
                { type: 'DistributorAccount', id: 'LIST' },
                { type: 'Distributor', id: 'LIST' },
                { type: 'License', id: 'CURRENT' },
            ],
        }),

        /** Disconnect: deselects the distributor and deletes its stored credentials. */
        deleteDistributorAccount: build.mutation<void, { slug: string }>({
            query: ({ slug }) => ({
                url: `/data-feed/distributors/accounts/${slug}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, { slug }) => [
                { type: 'DistributorAccount', id: slug },
                { type: 'DistributorAccount', id: 'LIST' },
                { type: 'Distributor', id: 'LIST' },
                { type: 'License', id: 'CURRENT' },
            ],
        }),
    }),
});

export const {
    useGetDistributorsQuery,
    useGetDistributorAccountsQuery,
    useUpsertDistributorAccountMutation,
    useDeleteDistributorAccountMutation,
} = distributorsApi;
