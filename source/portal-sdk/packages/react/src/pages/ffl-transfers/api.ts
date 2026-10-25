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

/** Who an open transfer waits on. */
export type TransferParty = 'merchant' | 'dealer' | 'buyer' | 'atf';

/** One open transfer, as the store last reported it. */
export type OpenTransfer = {
    id: number;
    /** The order's id in the store, when the store reported it. */
    order_id: number | null;
    order_number: string | null;
    buyer_name: string | null;
    dealer_name: string | null;
    /** How the buyer chose: pick, upload, defer or store. */
    option: string | null;
    status: string;
    waits_on: TransferParty;
    needs_sot: boolean;
    /** When the transfer last moved on, ISO 8601. */
    waiting_since: string | null;
    /** Whether the dealer opened the request. */
    is_request_opened: boolean;
};

/** The Transfers tab: the open transfers, the counts by party, and this month's shipments. */
export type TransfersPayload = {
    transfers: OpenTransfer[];
    counts: Record<TransferParty, number>;
    shipped_this_month: { shipped: number; received: number };
};

const transfersApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        /** The store's open transfers, the longest waiting first. */
        getFflTransfers: build.query<TransfersPayload, void>({
            query: () => ({ url: '/ffl-checkout/transfers' }),
            providesTags: [{ type: 'FflTransfer' as const, id: 'LIST' }],
        }),
    }),
});

export const { useGetFflTransfersQuery } = transfersApi;
