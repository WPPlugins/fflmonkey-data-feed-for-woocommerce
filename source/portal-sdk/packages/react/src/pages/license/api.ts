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

/** What the screens have already shown this store once. */
export type FirstRun = {
    tour_seen: boolean;
    /** The merchant hid the list on Home. */
    ready_list_hidden: boolean;
};

/** The licence these screens run on, as `GET /license` answers it. */
export type PortalLicense = {
    id: string;
    name: string | null;
    domain: string | null;
    product: 'data_feed' | 'ffl_checkout' | null;
    /** `custom` is a store's own website, with no plugin (pages/license/own-website.ts). */
    platform: 'woocommerce' | 'bigcommerce' | 'magento' | 'custom' | null;
    status: 'pending' | 'active' | 'suspended' | 'canceled' | null;
    selected_distributors: string[];
    last_sync_at: string | null;
    /** True right after a Data Feed licence's first payment, until the guided setup is finished or skipped; absent reads as false. */
    onboarding_pending?: boolean;
    /** Absent from an older backend. */
    first_run?: FirstRun;
    /** Screens this copy must not open, by route id, each with why (`update_plugin`); absent means every screen is on. */
    screens?: Record<string, string>;
};

/** Who is looking at the screens. */
export type PortalViewer = {
    is_admin: boolean;
    platform_role: 'none' | 'support' | 'admin';
    /** The operator acting as this store from the console; null or absent for the merchant. */
    acting_as?: ActingAs | null;
};

/** An FFL Monkey operator acting as the store. */
export type ActingAs = {
    operator_name: string;
    operator_email: string;
    /** Support may look, not change: every write answers 403. */
    read_only: boolean;
    /** Unix seconds when the operator's session for this store ends. */
    expires_at: number;
};

/** What `GET /license` answers: the licence and its viewer. */
export type PortalBootstrap = {
    license: PortalLicense;
    viewer: PortalViewer;
};

const licenseApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        /** The bootstrap call, cached until a mutation that changes the licence invalidates it. */
        getLicense: build.query<PortalBootstrap, void>({
            query: () => ({ url: '/license' }),
            providesTags: [{ type: 'License', id: 'CURRENT' }],
        }),

        /** The post-payment setup was finished or skipped; the licence and Home are refetched. */
        completeOnboarding: build.mutation<{ onboarded_at: string | null; onboarding_pending: boolean }, void>({
            query: () => ({ url: '/onboarding/complete', method: 'POST' }),
            invalidatesTags: [
                { type: 'License', id: 'CURRENT' },
                { type: 'Home', id: 'CURRENT' },
            ],
        }),

        /** Turns on what the screens remember for the store. What answers `GET /license` is changed at once, by `rememberFirstRunHere`. */
        rememberFirstRun: build.mutation<{ first_run: FirstRun }, Partial<Record<keyof FirstRun, true>>>({
            query: facts => ({ url: '/first-run', method: 'PUT', data: facts }),
        }),
    }),
});

export const { useGetLicenseQuery, useCompleteOnboardingMutation, useRememberFirstRunMutation } = licenseApi;

/**
 * Turns one fact on in this page's copy of the licence, so a screen moves on whether or not the backend can remember it.
 *
 * @param fact The fact.
 * @returns The action to dispatch.
 */
export function rememberFirstRunHere(fact: keyof FirstRun) {
    return licenseApi.util.updateQueryData('getLicense', undefined, bootstrap => {
        bootstrap.license.first_run = { tour_seen: false, ready_list_hidden: false, ...bootstrap.license.first_run, [fact]: true };
    });
}

/** The licence as the cache holds it, read without asking for it. */
export const selectLicense = licenseApi.endpoints.getLicense.select();
