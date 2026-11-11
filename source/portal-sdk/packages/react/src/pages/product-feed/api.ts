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
import { pruneQueryParams } from './lib/query-params';

/** Whose decision kept a product out of the merchant's shop. */
export type HiddenReason = 'restricted' | 'no_offers' | 'no_price' | 'not_published' | 'no_image';

export type ProductFeedRow = {
    id: number;
    sku: string;
    upc: string;
    title: string;
    manufacturer: { id: number | null; name: string | null };
    category: { id: number | null; name: string | null; slug: string | null };
    image_thumb_url: string | null;
    /** Cheapest distributor cost across the merchant's enabled distributors. */
    cost: string | null;
    /** Manufacturer-imposed minimum advertised price. */
    map: string | null;
    /** What this sells for in the merchant's shop, from their own projection. Null = not projected yet. */
    your_price: string | null;
    /** Currently-listed price on the merchant's storefront. Null until the storefront read-back lands. */
    listing_price: string | null;
    /** Whether this reaches the storefront. Null = no projection row yet. */
    in_store: boolean | null;
    /** Whose decision kept it out. Null when it's in the shop, or not projected yet. */
    why_hidden: HiddenReason | null;
    /** Total stock across the merchant's enabled distributors (sum). */
    stock: number;
    /** Count of distinct enabled distributors that carry this product. */
    source_count: number;
    /** When the product entered the catalog (ISO 8601). Absent from backends before the Added column. */
    added_at?: string | null;
    /** The states where it is prohibited or needs review, for the row's icon. Absent from older backends. */
    compliance?: ComplianceSummaryState[];
    /** The row's short line, in the backend's words ("Prohibited in CA (unverified)"); null where nothing restricts it. */
    compliance_line?: string | null;
};

/** One state that restricts a product, as a list row sees it. */
export type ComplianceSummaryState = {
    state: string;
    verdict: 'prohibited' | 'review';
    reasons: { kind: string; outcome: string; verified: boolean }[];
};

/** One state that restricts a product, with its law for "Show the law". */
export type ComplianceDetailState = {
    state: string;
    name: string;
    verdict: 'prohibited' | 'review';
    /** Each rule's words in quotes and its citation. */
    law: string;
};

/** One short line of the product page: a verdict, its states and the reason, in the backend's words. */
export type ComplianceLine = {
    verdict: 'prohibited' | 'review';
    states: string[];
    line: string;
};

/** The visibility slice: everything, the store, anything hidden, or one reason for being hidden. */
export type VisibilityFilter = 'all' | 'in_store' | 'hidden' | HiddenReason;

/** One value of the "Priced by" axis: a pricing rule's id, or `default` for the products no rule matched. The literal is the wire format. */
export type PricingRuleFilterValue = number | 'default';

export type ProductFeedFilters = {
    search?: string;
    /** Lists OR within each axis; the axes AND with each other. Empty means no filter on that axis. */
    manufacturer_ids?: number[];
    category_ids?: number[];
    pricing_rules?: PricingRuleFilterValue[];
    in_stock_only?: boolean;
    /** Only the products priced above their winning offer's MSRP, the ones Home counts. */
    above_msrp?: boolean;
    visibility?: VisibilityFilter | null;
    sort?: SortColumn;
    dir?: SortDirection;
    page?: number;
    per_page?: number;
};

/** The columns the table can be ordered by, named as the table shows them. The server owns the translation. */
export type SortColumn =
    | 'title'
    | 'upc'
    | 'manufacturer'
    | 'category'
    | 'cost'
    | 'map'
    | 'your_price'
    | 'in_store'
    | 'stock'
    | 'added';

export type SortDirection = 'asc' | 'desc';

/** The merchant's own projection row, read back: the source that won, the rule that fired, and what moved the price. Null when nothing has projected the product yet. */
export type PriceExplanation = {
    /** The retail price, as stored. Null when nothing could be priced. */
    your_price: string | null;
    in_store: boolean;
    why_hidden: HiddenReason | null;
    stock: number;
    computed_at: string | null;
    /** The source the projection was made from. */
    source: {
        kind: 'distributor' | 'in_house';
        slug: string;
        name: string;
        logo_url: string | null;
        cost_price: string | null;
        map_price: string | null;
        msrp_price: string | null;
        sku: string | null;
        /** How many sources this one beat. */
        considered: number;
    } | null;
    /** The rule that fired. Null means no rule matched; see `default_margin`. */
    rule: {
        id: number;
        name: string;
        apply_markup_price_to: 'cost' | 'msrp' | 'map_then_cost' | 'map_then_msrp';
        markup_percentage: number | null;
        markup_value_fixed: number | null;
    } | null;
    /** False for in-house stock, which the merchant prices themselves. */
    rules_apply: boolean;
    /** What applied instead when no rule matched. Null = published at bare cost. */
    default_margin: string | null;
    price_rounding: string | null;
    /** Whether this price was held at or above the distributor's MAP. */
    map_floor: boolean;
};

/** One photograph, in the two sizes the page renders. */
export type ProductImage = {
    id: number;
    /** Largest processed rendition. What the lightbox shows. */
    url: string;
    /** The 400px rendition, for the strip. Falls back to `url` when absent. */
    thumb_url: string;
    alt: string | null;
    width: number | null;
    height: number | null;
};

export type ProductDetailPayload = {
    pricing: PriceExplanation | null;
    product: {
        id: number;
        sku: string;
        upc: string;
        title: string;
        /** The same three facts `pricing` carries; read `pricing` for the reasoning behind them. */
        in_store: boolean | null;
        why_hidden: HiddenReason | null;
        your_price: string | null;
        description: string | null;
        model_number: string | null;
        manufacturer: { id: number | null; name: string | null };
        category: { id: number | null; name: string | null; slug: string | null };
        product_class: { slug: string | null; name: string | null };
        image_url: string | null;
        /** Every selected photograph, hero first. `image_url` is that same hero. */
        images: ProductImage[];
        attributes: Record<string, unknown>;
        dimensions: Record<string, unknown>;
        weight: string | null;
    };
    stats: {
        cheapest_cost: string | null;
        highest_cost: string | null;
        total_stock: number;
        source_count: number;
    };
    sources: {
        distributor_slug: string | null;
        distributor_name: string | null;
        /** Brand logo URL from the distributor's metadata; null when not registered. */
        logo_url: string | null;
        distributor_sku: string;
        cost_price: string | null;
        msrp_price: string | null;
        map_price: string | null;
        stock: number;
        last_seen_at: string | null;
    }[];
    /** The merchant's own stock of the product, whether or not it is the source; null without one, absent from older backends. */
    own_stock?: OwnStock | null;
    /** The states that restrict the product. Absent from older backends. */
    compliance?: ComplianceDetailState[];
    /** The short lines, one per verdict and reason. Absent from older backends. */
    compliance_lines?: ComplianceLine[];
    /** The note under them ("FFL Monkey's rules, not yet verified."); null where nothing restricts the product. */
    compliance_note?: string | null;
};

/** The merchant's own stock of one product, from In-house inventory. */
export type OwnStock = {
    sku: string | null;
    /** What the merchant sells it at; it competes with the distributors' prices. */
    price: string;
    cost_price: string | null;
    stock: number;
    updated_at: string | null;
};

/** Where a store's price came from in one state of its history. */
export type HistorySource = { kind: 'distributor' | 'in_house'; slug: string; name: string | null };

/** The store's price, stock and visibility at one moment. */
export type StoreState = { price: string | null; stock: number; in_store: boolean; source: HistorySource | null };

/** Why the store's price was worked out again, as the backend names it. */
export type StoreChangeReason =
    | 'default_margin'
    | 'price_rounding'
    | 'map_floor'
    | 'keep_out_of_stock'
    | 'drop_ship_only'
    | 'settings'
    | 'pricing_rules'
    | 'exclusions'
    | 'distributors'
    | 'licence_activated'
    | 'in_house_inventory'
    | 'distributor_feed'
    | 'distributor_listed'
    | 'distributor_dropped'
    | 'picture_arrived'
    | 'picture_lost'
    | 'updates_resumed'
    | 'other';

/** What a distributor sent for its offer at one moment. */
export type OfferState = { cost: string | null; map: string | null; msrp: string | null; stock: number };

/** The setting a store's recompute ran for, with the value it priced with. */
export type HistorySetting = { key: string; value: string | boolean | null };

/** A field FFL Monkey set, with the value a line can say. */
export type CatalogChange = { field: string; value: string | null };

/**
 * One line of a product's history. `previous` is null where the history holds no earlier state; `why_hidden`,
 * `setting` and `changes` are absent from older backends and null or empty where nothing was kept.
 */
export type HistoryEntry =
    | ({
          kind: 'store';
          at: string;
          reason: StoreChangeReason;
          why_hidden?: HiddenReason | null;
          setting?: HistorySetting | null;
          previous: StoreState | null;
      } & StoreState)
    | ({ kind: 'distributor'; at: string; distributor: { slug: string; name: string }; previous: OfferState | null } & OfferState)
    | { kind: 'catalog_edit'; at: string; fields: string[]; changes?: CatalogChange[] }
    | { kind: 'added'; at: string };

/** One page of a product's history, newest first. */
export type ProductHistoryPayload = {
    entries: HistoryEntry[];
    meta: { page: number; per_page: number; has_more: boolean; store_days: number };
};

/** How many history entries a page holds. */
export const HISTORY_PAGE_SIZE = 10;

export type ProductFeedIndexPayload = {
    rows: ProductFeedRow[];
    meta: { page: number; per_page: number; total: number; last_page: number };
};

export type FilterOption = { id: number; name: string };

/** A category with its place in the tree; a parent is a legitimate pick and filters its whole subtree. `path` is the root-to-leaf display path. */
export type CategoryFilterOption = FilterOption & {
    slug: string;
    parent_id: number | null;
    depth: number;
    path: string;
};

/** The global product-class vocabulary, returned even to a merchant with no distributors selected. */
export type ProductClassFilterOption = FilterOption & {
    slug: string;
    is_ffl_required: boolean;
    is_sot_required: boolean;
    is_ammunition: boolean;
};

export type FilterOptionsPayload = {
    manufacturers: FilterOption[];
    categories: CategoryFilterOption[];
    product_classes: ProductClassFilterOption[];
};

const productFeedApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getProductFeed: build.query<ProductFeedIndexPayload, ProductFeedFilters>({
            query: filters => ({
                url: '/data-feed/product-feed',
                params: pruneQueryParams(filters),
            }),
            providesTags: result =>
                result
                    ? [
                          { type: 'ProductFeed' as const, id: 'LIST' },
                          ...result.rows.map(row => ({ type: 'ProductFeed' as const, id: row.id })),
                      ]
                    : [{ type: 'ProductFeed', id: 'LIST' }],
        }),

        getProductFeedFilterOptions: build.query<FilterOptionsPayload, void>({
            query: () => ({ url: '/data-feed/product-feed/filter-options' }),
            providesTags: [{ type: 'ProductFeed', id: 'FILTER_OPTIONS' }],
        }),

        getProductDetail: build.query<ProductDetailPayload, { id: number }>({
            query: ({ id }) => ({ url: `/data-feed/product-feed/${id}` }),
            providesTags: (_result, _error, { id }) => [{ type: 'ProductFeed', id }],
        }),

        getProductHistory: build.infiniteQuery<ProductHistoryPayload, number, number>({
            infiniteQueryOptions: {
                initialPageParam: 1,
                getNextPageParam: (lastPage, _allPages, lastPageParam) => (lastPage?.meta?.has_more ? lastPageParam + 1 : undefined),
            },
            query: ({ queryArg, pageParam }) => ({
                url: `/data-feed/product-feed/${queryArg}/history`,
                params: { page: pageParam, per_page: HISTORY_PAGE_SIZE },
            }),
            providesTags: (_result, _error, id) => [{ type: 'ProductFeed', id }],
        }),
    }),
});

export const {
    useGetProductFeedQuery,
    useGetProductFeedFilterOptionsQuery,
    useGetProductDetailQuery,
    useGetProductHistoryInfiniteQuery,
} = productFeedApi;
