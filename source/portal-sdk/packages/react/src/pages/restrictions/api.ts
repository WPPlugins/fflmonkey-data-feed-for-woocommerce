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

import type { RuleImpactPreview } from '../../components/rule-preview';
import { api } from '../../redux/api';

export type RestrictionType = 'exclude' | 'only_show';

/** What a matched code turned out to name. `in_store` and `price` are this store's; `null` means it has no price row yet. */
export type CodeProduct = {
    title: string;
    /** The product's own UPC, whichever code found it. Null when it carries none. */
    upc?: string | null;
    manufacturer: string | null;
    in_store: boolean | null;
    price: string | null;
};

/** Per-code resolution of a list: which codes name a product and which name nothing. */
export type CodeMatch = {
    matched: number;
    /** In the order the merchant typed them. */
    unmatched: string[];
    /** True when the list was longer than the server resolves in one call. */
    truncated: boolean;
    /** Every matched code, keyed by the code. */
    products: Record<string, CodeProduct>;
};

export type CodeMatchResult = { upcs: CodeMatch; skus: CodeMatch };

export type ProductRestriction = {
    id: number;
    name: string;
    restriction_type: RestrictionType;
    /** The older singular scope; `distributor_slugs` is what decides. */
    distributor_slug: string | null;
    distributor_slugs: string[];
    disabled: boolean;
    categories: number[];
    manufacturers: number[];
    product_classes: number[];
    upcs: string[];
    skus: string[];
    min_stock: number | null;
    from_price: number | null;
    to_price: number | null;
};

export type ProductRestrictionInput = Omit<ProductRestriction, 'id'> & {
    /** Echoed back to commit a save the server said empties the storefront. */
    confirm_token?: string;
    /** Echoed back to commit a restriction the server said matches nothing. */
    acknowledge_zero_match?: boolean;
};

/** "Which products would this exclusion take out?": the axes of a restriction plus a name search. */
export type RestrictionMatchesBody = {
    manufacturers: number[];
    categories: number[];
    product_classes: number[];
    distributor_slugs: string[];
    upcs: string[];
    skus: string[];
    min_stock: number | null;
    from_price: number | null;
    to_price: number | null;
    search?: string;
    /** The exclusion being edited. */
    except_id?: number | null;
    page?: number;
    per_page?: number;
    with_upcs?: boolean;
};

/** One product an unsaved exclusion matches. */
export type MatchedProduct = {
    id: number;
    title: string;
    upc: string | null;
    sku: string | null;
    manufacturer: string | null;
    category: string | null;
    image_thumb_url: string | null;
    /** Cheapest wholesale cost across the licence's distributors. */
    cost: string | null;
    /** Total stock across the licence's distributors. */
    stock: number;
    your_price: string | null;
    /** In the store right now. Null: not priced for this store yet. */
    in_store: boolean | null;
    why_hidden: string | null;
    /** The enabled exclusion that already names it, if any. */
    left_out_by: { id: number; name: string; is_this: boolean } | null;
};

export type RestrictionMatches = {
    rows: MatchedProduct[];
    meta: { page: number; per_page: number; total: number; last_page: number };
    summary: {
        matched: number;
        /** Matched and in the store now: what saving takes out. */
        leaving: number;
        already_out: number;
        /** On an edit: products this exclusion hides that the new version lets back in. */
        returning: number;
        /** Products in the store right now. */
        store_total: number;
    };
    upcs?: string[];
    upcs_truncated?: boolean;
};

export type RestrictionCounts = {
    store_total: number;
    catalog_total: number;
    /** Products nobody has in stock: the "Out of stock everywhere" tile's count. Absent from a backend older than the field. */
    out_of_stock_total?: number;
    /** Products a distributor has in stock that none will drop-ship: the "Not drop-shippable" row's count. Absent from a backend older than the field. */
    not_drop_shippable_total?: number;
    /** Products each exclusion matches, by id. */
    counts: Record<string, number>;
};

/** One kind of product inside a department, with the products a store's distributors offer in it, and its own sub-kinds. */
export type DepartmentKind = {
    id: number;
    slug: string;
    name: string;
    product_count: number;
    /** The sub-kinds under a kind; absent under a sub-kind, and from a backend that does not send them. */
    kinds?: DepartmentKind[];
};

/** A department of our tree, with its products and the kinds under it; exclusions do not change the counts. */
export type Department = DepartmentKind & { kinds: DepartmentKind[] };

/** The department switches: what the store's distributors offer, and the categories it has turned off. */
export type DepartmentsPayload = {
    departments: Department[];
    excluded: number[];
    /** The exclusion the switches keep their categories in, or null when nothing is off. */
    exclusion_id: number | null;
};

/** The 422 body a catalogue-wipe shape comes back with. */
export type CatalogueWipeError = {
    error: 'catalogue_wipe_confirmation_required';
    message: string;
    wipe_shape: string;
    confirm_token: string;
};

const restrictionsApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getRestrictions: build.query<{ restrictions: ProductRestriction[] }, void>({
            query: () => ({ url: '/data-feed/restrictions' }),
            providesTags: result =>
                result
                    ? [
                          ...result.restrictions.map(({ id }) => ({
                              type: 'Restriction' as const,
                              id,
                          })),
                          { type: 'Restriction' as const, id: 'LIST' },
                      ]
                    : [{ type: 'Restriction' as const, id: 'LIST' }],
        }),

        createRestriction: build.mutation<
            { restriction: ProductRestriction },
            ProductRestrictionInput
        >({
            query: body => ({ url: '/data-feed/restrictions', method: 'POST', data: body }),
            invalidatesTags: [
                { type: 'Restriction', id: 'LIST' },
                { type: 'Restriction', id: 'COUNTS' },
                { type: 'Restriction', id: 'MATCHES' },
            ],
        }),

        updateRestriction: build.mutation<
            { restriction: ProductRestriction },
            { id: number; body: ProductRestrictionInput }
        >({
            query: ({ id, body }) => ({
                url: `/data-feed/restrictions/${id}`,
                method: 'PUT',
                data: body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'Restriction', id },
                { type: 'Restriction', id: 'LIST' },
                { type: 'Restriction', id: 'COUNTS' },
                { type: 'Restriction', id: 'MATCHES' },
            ],
        }),

        /** What this restriction would hide. Writes nothing. */
        previewRestriction: build.mutation<
            { preview: RuleImpactPreview },
            { id?: number | null; body: ProductRestrictionInput }
        >({
            query: ({ id, body }) => ({
                url:
                    id != null
                        ? `/data-feed/restrictions/${id}/preview`
                        : '/data-feed/restrictions/preview',
                method: 'POST',
                data: body,
            }),
        }),

        /** Which of these codes name a product. Read-only; POST because the lists are longer than a URL carries. */
        matchRestrictionCodes: build.mutation<CodeMatchResult, { upcs?: string[]; skus?: string[] }>({
            query: body => ({
                url: '/data-feed/restrictions/match-codes',
                method: 'POST',
                data: body,
            }),
        }),

        /** Every product an unsaved exclusion matches, a page at a time. Read-only; POST for the same reason. */
        listRestrictionMatches: build.query<RestrictionMatches, RestrictionMatchesBody>({
            query: body => ({ url: '/data-feed/restrictions/products', method: 'POST', data: body }),
            providesTags: [{ type: 'Restriction', id: 'MATCHES' }],
        }),

        /** How many products each exclusion matches, and the store total. */
        getRestrictionCounts: build.query<RestrictionCounts, void>({
            query: () => ({ url: '/data-feed/restrictions/counts' }),
            providesTags: [{ type: 'Restriction', id: 'COUNTS' }],
        }),

        /** The department switches. */
        getDepartments: build.query<DepartmentsPayload, void>({
            query: () => ({ url: '/data-feed/restrictions/departments' }),
            providesTags: [{ type: 'Restriction', id: 'DEPARTMENTS' }],
        }),

        /** Turns off exactly these categories; an empty list turns everything back on. */
        saveDepartments: build.mutation<DepartmentsPayload, { categories: number[]; confirm_token?: string }>({
            query: body => ({ url: '/data-feed/restrictions/departments', method: 'PUT', data: body }),
            invalidatesTags: [
                { type: 'Restriction', id: 'DEPARTMENTS' },
                { type: 'Restriction', id: 'LIST' },
                { type: 'Restriction', id: 'COUNTS' },
                { type: 'Restriction', id: 'MATCHES' },
            ],
        }),

        deleteRestriction: build.mutation<void, { id: number }>({
            query: ({ id }) => ({
                url: `/data-feed/restrictions/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'Restriction', id },
                { type: 'Restriction', id: 'LIST' },
                { type: 'Restriction', id: 'COUNTS' },
                { type: 'Restriction', id: 'MATCHES' },
            ],
        }),
    }),
});

export const {
    useGetRestrictionsQuery,
    useCreateRestrictionMutation,
    useUpdateRestrictionMutation,
    useDeleteRestrictionMutation,
    usePreviewRestrictionMutation,
    useMatchRestrictionCodesMutation,
    useListRestrictionMatchesQuery,
    useGetRestrictionCountsQuery,
    useGetDepartmentsQuery,
    useSaveDepartmentsMutation,
} = restrictionsApi;
