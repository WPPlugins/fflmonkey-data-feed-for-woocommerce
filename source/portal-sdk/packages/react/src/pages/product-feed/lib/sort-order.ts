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

import type { SortColumn, SortDirection } from '../api';

const SORT_VALUES: readonly SortColumn[] = [
    'title',
    'upc',
    'manufacturer',
    'category',
    'cost',
    'map',
    'your_price',
    'in_store',
    'stock',
    'added',
];

/** The order the list opens in: newest first. The page always sends it, since the server's own default is title order. */
export const DEFAULT_SORT: SortColumn = 'added';
export const DEFAULT_DIR: SortDirection = 'desc';

/** The composite values an older URL carries, and the column and direction each one means. */
const LEGACY_SORTS: Record<string, [SortColumn, SortDirection]> = {
    cost_asc: ['cost', 'asc'],
    cost_desc: ['cost', 'desc'],
    stock_desc: ['stock', 'desc'],
};

/** The columns that open descending on their first click. */
const DESCENDING_FIRST: readonly SortColumn[] = [
    'cost',
    'map',
    'your_price',
    'in_store',
    'stock',
    'added',
];

/**
 * The direction a column opens in on its first click.
 *
 * @param column The column clicked.
 * @returns `desc` for quantities and dates, `asc` for text.
 */
export function defaultDirectionFor(column: SortColumn): SortDirection {
    return DESCENDING_FIRST.includes(column) ? 'desc' : 'asc';
}

/**
 * The column and direction a click on a heading moves the table to.
 *
 * @param column The column clicked.
 * @param current The column the table is sorted by.
 * @param currentDirection The direction it is sorted in.
 * @returns The clicked column, flipped when it is already the current one, otherwise opened in its own direction.
 */
export function nextSort(
    column: SortColumn,
    current: SortColumn,
    currentDirection: SortDirection,
): [SortColumn, SortDirection] {
    if (column !== current) {
        return [column, defaultDirectionFor(column)];
    }

    return [column, currentDirection === 'asc' ? 'desc' : 'asc'];
}

/**
 * The column and direction a URL asks for.
 *
 * @param sort The `sort` parameter: a column name, or a legacy composite such as `cost_desc`.
 * @param direction The `dir` parameter.
 * @returns The pair the URL names, or the default when the column is not one the table serves.
 */
export function parseSort(sort: string | null, direction: string | null): [SortColumn, SortDirection] {
    if (sort !== null && sort in LEGACY_SORTS) {
        return LEGACY_SORTS[sort];
    }

    if (sort === null || !(SORT_VALUES as readonly string[]).includes(sort)) {
        return [DEFAULT_SORT, DEFAULT_DIR];
    }

    const column = sort as SortColumn;

    return [column, direction === 'asc' || direction === 'desc' ? direction : defaultDirectionFor(column)];
}
