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

/** One of our categories with this store's answer for it. The screen shows depth 0 and 1; deeper ones follow their parent. */
export type CategoryMappingRow = {
    slug: string;
    name: string;
    parent: string | null;
    depth: number;
    /** The store category's slug and name as last reported, beside the id. */
    target_slug: string | null;
    target_name: string | null;
    /** The store category this one is filed under, or null to follow the nearest category above it with an answer. */
    target_term_id: string | null;
    /** This store's products in the category and everything under it. */
    product_count: number;
};

export type CategoryMappingOrphan = {
    canonical_slug: string;
    target_slug: string | null;
};

/** `ours`: we add our categories to the store. `store`: the merchant's own, by their answers. */
export type CategoryMode = 'ours' | 'store';

/** One of the store's categories, as its plugin last reported them, in tree order. */
export type StoreCategory = {
    id: string;
    parent: string | null;
    name: string;
    slug: string;
    count: number;
    is_default: boolean;
    /** Made by the plugin for FFL Monkey's tree: in the store, but not the merchant's own. */
    is_ours?: boolean;
    /** The one of our categories the term holds, when the plugin made or adopted it for one. */
    canonical_slug?: string | null;
};

export type CategoryMappingsResponse = {
    categories: CategoryMappingRow[];
    orphans: CategoryMappingOrphan[];
    mode: CategoryMode;
    version: string;
    /** When the store last saved a choice; null until it has. */
    decided_at: string | null;
    store_categories: StoreCategory[];
    /** Null until the store's plugin has reported its categories. */
    store_categories_reported_at: string | null;
    /** The store has more categories than a report carries; the list is cut short. */
    store_categories_truncated: boolean;
};

export type SaveCategoryMappingsBody = {
    mode: CategoryMode;
    mappings: { slug: string; target_term_id: string | null }[];
};

/** Where the AI puts one of our categories: one of the store's, a new one, or nowhere of its own (every field null). */
export type ProposedPlacement = {
    slug: string;
    store_id: string | null;
    new_name: string | null;
    new_parent_store_id: string | null;
    /** The department whose new category this one goes under. */
    new_parent_slug: string | null;
};

export type ProposalBody = { plan: 'none' | 'gaps' | 'kinds'; categories: string[] };

const readApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getCategoryMappings: build.query<CategoryMappingsResponse, void>({
            query: () => ({ url: '/data-feed/category-mappings' }),
            providesTags: [{ type: 'CategoryMapping' as const, id: 'LIST' }],
        }),
    }),
});

/** One save for the whole screen; its response is the GET's body and goes straight into the GET's cache. */
const categoryMappingsApi = readApi.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        saveCategoryMappings: build.mutation<CategoryMappingsResponse, SaveCategoryMappingsBody>({
            query: body => ({
                url: '/data-feed/category-mappings',
                method: 'PUT',
                data: body,
            }),
            async onQueryStarted(_body, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(readApi.util.upsertQueryData('getCategoryMappings', undefined, data));
                } catch {
                    // Refused: the screen shows why, and the cache keeps the last answer the server gave.
                }
            },
            invalidatesTags: [{ type: 'Home', id: 'CURRENT' }],
        }),

        /** The AI's proposal for a store keeping its own categories. Saves nothing. */
        proposeCategoryPlacements: build.mutation<{ placements: ProposedPlacement[] }, ProposalBody>({
            query: body => ({ url: '/data-feed/category-mappings/proposal', method: 'POST', data: body }),
        }),
    }),
});

export const { useGetCategoryMappingsQuery, useSaveCategoryMappingsMutation, useProposeCategoryPlacementsMutation } = categoryMappingsApi;
