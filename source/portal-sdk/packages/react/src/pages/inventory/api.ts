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

import http from '../../lib/axios';
import { downloadCsv } from '../../lib/csv';
import type { CatalogPhoto } from '../../lib/image-variant';
import { api } from '../../redux/api';

/** The catalog product a row's UPC matches. */
export type InventoryProduct = {
    id: number;
    title: string;
    /** The hero photograph with its renditions, or null when it has none. */
    image: CatalogPhoto | null;
};

/** One in-house row, as the backend sends it. */
export type MerchantInventoryItem = {
    id: number;
    upc: string;
    sku: string | null;
    stock: number;
    /** A decimal as a string, never a float. */
    price: string;
    cost_price: string | null;
    notes: string | null;
    /** Who last wrote the row; `fastbound` rows are the connector's until edited in the grid. */
    source: 'manual' | 'csv' | 'spreadsheet' | 'api' | 'fastbound';
    updated_at: string | null;
    /** The catalog product the UPC matches, null when the catalog has none; absent from an older backend. */
    product?: InventoryProduct | null;
};

/** What the catalog says about one UPC. */
export type CatalogProductLookup = { product: InventoryProduct | null };

/** One page of the inventory. */
export type InventoryPayload = {
    items: MerchantInventoryItem[];
    meta: { total: number; per_page: number; current_page: number; last_page: number };
};

/** What the importer did with one CSV row. */
export type CsvOutcomeRow = {
    row_number: number;
    upc: string;
    status: 'imported' | 'failed';
    error: string | null;
};

/** What the importer did with the whole file. */
export type CsvImportOutcome = {
    imported: number;
    failed: number;
    rows: CsvOutcomeRow[];
};

/** The body a PUT of one row carries. */
export type InventoryUpsertBody = {
    stock?: number;
    price: string | number;
    cost_price?: string | number | null;
    sku?: string | null;
    notes?: string | null;
};

const inventoryApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getInventory: build.query<InventoryPayload, { perPage?: number } | void>({
            query: args => ({
                url: '/data-feed/in-house-inventory',
                params: { per_page: args?.perPage ?? 100 },
            }),
            providesTags: result =>
                result
                    ? [
                          ...result.items.map(({ id }) => ({ type: 'Inventory' as const, id })),
                          { type: 'Inventory' as const, id: 'LIST' },
                      ]
                    : [{ type: 'Inventory' as const, id: 'LIST' }],
        }),

        upsertInventoryItem: build.mutation<
            { item: MerchantInventoryItem },
            { upc: string; body: InventoryUpsertBody }
        >({
            query: ({ upc, body }) => ({
                url: `/data-feed/in-house-inventory/${upc}`,
                method: 'PUT',
                data: body,
            }),
            invalidatesTags: [{ type: 'Inventory', id: 'LIST' }],
        }),

        lookupCatalogProduct: build.query<CatalogProductLookup, string>({
            query: upc => ({ url: `/data-feed/in-house-inventory/catalog-products/${encodeURIComponent(upc)}` }),
        }),

        deleteInventoryItem: build.mutation<void, { upc: string }>({
            query: ({ upc }) => ({
                url: `/data-feed/in-house-inventory/${upc}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'Inventory', id: 'LIST' }],
        }),

        importInventoryCsv: build.mutation<CsvImportOutcome, { file: File }>({
            query: ({ file }) => {
                const formData = new FormData();
                formData.append('file', file);

                return {
                    url: '/data-feed/in-house-inventory/import-csv',
                    method: 'POST',
                    data: formData,
                };
            },
            invalidatesTags: [{ type: 'Inventory', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetInventoryQuery,
    useUpsertInventoryItemMutation,
    useLookupCatalogProductQuery,
    useDeleteInventoryItemMutation,
    useImportInventoryCsvMutation,
} = inventoryApi;

export const INVENTORY_EXPORT_PATH = '/data-feed/in-house-inventory/export-csv';

/**
 * Downloads the current inventory as CSV through the API client, under the backend's filename.
 *
 * @returns Resolves once the browser has been handed the file.
 */
export async function downloadInventoryCsv(): Promise<void> {
    const response = await http({ url: INVENTORY_EXPORT_PATH, method: 'GET', responseType: 'text' });

    downloadCsv(filenameFrom(response.headers?.['content-disposition']) ?? 'inventory.csv', String(response.data ?? ''));
}

/**
 * The filename a `Content-Disposition` header names.
 *
 * @param disposition The header's value, whatever type the client gave it.
 * @returns The filename, or null when the header names none.
 */
function filenameFrom(disposition: unknown): string | null {
    if (typeof disposition !== 'string') {
        return null;
    }

    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);

    return match ? decodeURIComponent(match[1].trim()) : null;
}
