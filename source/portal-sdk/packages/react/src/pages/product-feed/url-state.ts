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

import type { ProductFeedFilters } from './api';
import { DEFAULT_DIR, DEFAULT_SORT, defaultDirectionFor, parseSort } from './lib/sort-order';
import { parseIdList, parsePositiveInt, parsePricingRules, parseVisibility } from './lib/url-parsers';

export { DEFAULT_DIR, DEFAULT_SORT, defaultDirectionFor, nextSort } from './lib/sort-order';

/** Rows per page; the merchant cannot change it, so it never enters the URL. */
export const DEFAULT_PER_PAGE = 100;

/**
 * The filters a URL's query string names. Missing and garbled values are tolerated;
 * the sort, the direction and the page always resolve to something.
 *
 * @param params The URL's query string.
 * @returns The filters, with `in_store` as the visibility when the URL names none.
 */
export function filtersFromUrl(params: URLSearchParams): ProductFeedFilters {
    const [sort, direction] = parseSort(params.get('sort'), params.get('dir'));

    const filters: ProductFeedFilters = {
        page: parsePositiveInt(params.get('page')) ?? 1,
        per_page: DEFAULT_PER_PAGE,
        sort,
        dir: direction,
    };

    const search = params.get('search');
    if (search !== null && search.trim() !== '') {
        filters.search = search.trim();
    }

    const manufacturerIds = parseIdList(params, 'manufacturer_ids', 'manufacturer_id');
    if (manufacturerIds.length > 0) {
        filters.manufacturer_ids = manufacturerIds;
    }

    const categoryIds = parseIdList(params, 'category_ids', 'category_id');
    if (categoryIds.length > 0) {
        filters.category_ids = categoryIds;
    }

    const pricingRules = parsePricingRules(params);
    if (pricingRules.length > 0) {
        filters.pricing_rules = pricingRules;
    }

    if (params.get('in_stock_only') === '1') {
        filters.in_stock_only = true;
    }

    if (params.get('above_msrp') === '1') {
        filters.above_msrp = true;
    }

    filters.visibility = parseVisibility(params.get('visibility')) ?? 'in_store';

    return filters;
}

/**
 * The query string a set of filters writes, with every default left out.
 * Lists are comma-joined; the sort and its direction are written together or not at all.
 *
 * @param filters The filters to write.
 * @returns The parameters for `setSearchParams()`.
 */
export function filtersToUrlParams(filters: ProductFeedFilters): Record<string, string> {
    const params: Record<string, string> = {};

    if (filters.search && filters.search.trim() !== '') {
        params.search = filters.search.trim();
    }
    if (filters.manufacturer_ids?.length) {
        params.manufacturer_ids = filters.manufacturer_ids.join(',');
    }
    if (filters.category_ids?.length) {
        params.category_ids = filters.category_ids.join(',');
    }
    if (filters.pricing_rules?.length) {
        params.pricing_rules = filters.pricing_rules.join(',');
    }
    if (filters.in_stock_only) {
        params.in_stock_only = '1';
    }
    if (filters.above_msrp) {
        params.above_msrp = '1';
    }
    if (filters.visibility && filters.visibility !== 'in_store') {
        params.visibility = filters.visibility;
    }
    const sort = filters.sort ?? DEFAULT_SORT;
    const direction = filters.dir ?? defaultDirectionFor(sort);
    if (sort !== DEFAULT_SORT || direction !== DEFAULT_DIR) {
        params.sort = sort;
        params.dir = direction;
    }
    if (filters.page && filters.page !== 1) {
        params.page = String(filters.page);
    }

    return params;
}

/**
 * How many filter axes are in effect, for the badge on the Filters button.
 * One per axis however many values it holds; the search, the sort and the default scope do not count.
 *
 * @param filters The filters in effect.
 * @returns The count.
 */
export function countActiveFilters(filters: ProductFeedFilters): number {
    let count = 0;
    if (filters.manufacturer_ids?.length) count++;
    if (filters.category_ids?.length) count++;
    if (filters.pricing_rules?.length) count++;
    if (filters.in_stock_only) count++;
    if (filters.above_msrp) count++;
    if (filters.visibility && filters.visibility !== 'in_store') count++;

    return count;
}
