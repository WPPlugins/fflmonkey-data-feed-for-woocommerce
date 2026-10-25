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

import { useGetProductHistoryInfiniteQuery } from '../api';
import { historyLines, type HistoryLine } from '../lib/product-history-model';

/** The product page's log: its lines, newest first, and the way to older ones. */
export type ProductHistory = {
    status: 'loading' | 'error' | 'loaded';
    lines: HistoryLine[];
    /** How many days back the store's own changes go. */
    storeDays: number;
    hasOlder: boolean;
    isLoadingOlder: boolean;
    showOlder: () => void;
};

/** How far back the store's own changes go when the answer does not say. */
const STORE_DAYS = 30;

/**
 * Loads a product's history a page at a time, and says it in the merchant's words.
 *
 * @param productId The product.
 * @param isEnabled Whether to load it: only once the product itself has loaded.
 * @returns The log's state, its lines and Show older.
 */
export function useProductHistory(productId: number, isEnabled: boolean): ProductHistory {
    const query = useGetProductHistoryInfiniteQuery(productId, { skip: !isEnabled });
    const pages = query.data?.pages ?? [];
    const lastPage = pages.at(-1);

    return {
        status: query.isError ? 'error' : query.isLoading || !query.data ? 'loading' : 'loaded',
        lines: historyLines(pages.flatMap(page => (Array.isArray(page?.entries) ? page.entries : []))),
        storeDays: typeof lastPage?.meta?.store_days === 'number' ? lastPage.meta.store_days : STORE_DAYS,
        hasOlder: Boolean(query.hasNextPage),
        isLoadingOlder: query.isFetchingNextPage,
        showOlder: () => {
            void query.fetchNextPage();
        },
    };
}
