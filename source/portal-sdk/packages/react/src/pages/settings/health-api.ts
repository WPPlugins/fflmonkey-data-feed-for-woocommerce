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

/** GET /data-feed/health: what the backend knows about this store's updates. Read with `currentData`; an older backend answers 404. */
export type StoreHealth = {
    updates: {
        paused: boolean;
        /** When the pause began. Null whenever updates are on. */
        paused_since: string | null;
        /** The last delivery the store accepted. Null: nothing received yet. */
        last_delivered_at: string | null;
        failures_24h: number;
    };
    store: {
        last_seen_at: string | null;
        quiet: boolean;
        quiet_after_hours: number;
    };
    distributors: Array<{
        slug: string;
        name: string;
        last_synced_at: string | null;
        stale: boolean;
    }>;
    stale_after_hours: number;
};

/** How often an open Settings page asks for the store's health again. */
export const HEALTH_POLL_MS = 60_000;

const healthApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getStoreHealth: build.query<StoreHealth, void>({
            query: () => ({ url: '/data-feed/health' }),
            // The pause is a setting, so pausing or resuming refreshes the verdict.
            providesTags: [{ type: 'Setting' as const, id: 'is_target_woocommerce_enabled' }],
        }),
    }),
});

export const { useGetStoreHealthQuery } = healthApi;
