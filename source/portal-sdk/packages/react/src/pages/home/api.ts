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

/** One step of the setup list: `categories` (when the store reported its own), `distributors`, `pricing`, `sync`. */
export type SetupStep = {
    key: string;
    label: string;
    done: boolean;
    detail: string;
    to: string;
};

/** Something the store owner can fix themselves, decided by the backend, most urgent first. */
export type PendingAction = {
    key: string;
    severity: 'critical' | 'warning' | 'info';
    title: string;
    detail: string;
    /** `to` is a portal route; `href` is an outside page, opened in a new tab; `query` is filters the route's screen reads, which an older backend leaves out. */
    cta: { label: string; to?: string; href?: string; query?: Record<string, string> };
};

export type HomePayload = {
    license: {
        name: string;
        domain: string | null;
        status: string | null;
        product: string | null;
        /** The store's own icon, or null until it has one. Absent from an older backend. */
        icon_url?: string | null;
    };
    setup: SetupStep[];
    feed: {
        total: number;
        /** What we would offer this store under its own rules, not what is in its WooCommerce. */
        visible: number;
        /** Why the rest are not visible, by cause; `restricted` is the only one a merchant can act on here. */
        hidden: {
            restricted: number;
            no_offers: number;
            not_published: number;
            no_image: number;
        };
        last_computed_at: string | null;
        distributor_count: number;
    };
    store: {
        last_seen_at: string | null;
        /** Silent long enough that prices are going stale. */
        quiet: boolean;
        never_connected: boolean;
        quiet_after_hours: number;
        sync_status: string | null;
        sync_imported: number | null;
        sync_total: number | null;
        /** The products the store says it published, the number its own Dashboard shows; absent or null from an older plugin or backend. */
        products_published?: number | null;
        plugin_version: string | null;
    };
    delivery_failures_24h: number;

    /** Most urgent first. Optional so a payload from an older backend reads as none. */
    actions?: PendingAction[];

    /** What reached the store, which the product counts alone cannot say. */
    activity: {
        delivered_24h: number;
        delivered_7d: number;
        /** Null when nothing has ever been delivered. */
        last_delivered_at: string | null;
    };
};

const homeApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getHome: build.query<HomePayload, void>({
            query: () => ({ url: '/home' }),
            providesTags: [{ type: 'Home', id: 'CURRENT' }],
        }),
    }),
});

export const { useGetHomeQuery } = homeApi;
