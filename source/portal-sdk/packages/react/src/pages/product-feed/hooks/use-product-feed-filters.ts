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

import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

import type { ProductFeedFilters, SortColumn } from '../api';
import {
    countActiveFilters,
    DEFAULT_DIR,
    DEFAULT_SORT,
    filtersFromUrl,
    filtersToUrlParams,
    nextSort,
} from '../url-state';

/** The two axes a cell click narrows the list by. */
export type IdFilterKey = 'manufacturer_ids' | 'category_ids';

/**
 * The list's filters, sort and page, read from the URL and written back to it.
 *
 * @returns The filters in effect, the sort, and the handlers that change them.
 */
export function useProductFeedFilters() {
    const [searchParams, setSearchParams] = useSearchParams();
    const filters = useMemo(() => filtersFromUrl(searchParams), [searchParams]);
    const sortColumn = filters.sort ?? DEFAULT_SORT;
    const sortDirection = filters.dir ?? DEFAULT_DIR;

    const applyFilters = (patch: Partial<ProductFeedFilters>) => {
        setSearchParams(filtersToUrlParams({ ...filters, ...patch }));
    };

    /** Narrows the list to one manufacturer or category, or clears that axis when it is already the only value. */
    const toggleIdFilter = (key: IdFilterKey, id: number) => {
        const current = filters[key] ?? [];
        const isAlone = current.length === 1 && current[0] === id;

        applyFilters({ [key]: isAlone ? undefined : [id], page: 1 });
    };

    const changeSort = (column: SortColumn) => {
        const [nextColumn, nextDirection] = nextSort(column, sortColumn, sortDirection);
        applyFilters({ sort: nextColumn, dir: nextDirection, page: 1 });
    };

    const changePage = (page: number) => {
        scrollWindowToTop();
        applyFilters({ page });
    };

    return {
        filters,
        sortColumn,
        sortDirection,
        activeFilterCount: countActiveFilters(filters),
        applyFilters,
        toggleIdFilter,
        changeSort,
        changePage,
        clearAll: () => setSearchParams({}),
    };
}

/** Snaps every scroll container to the top, instantly, before the page changes. */
function scrollWindowToTop(): void {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
}
