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

import type { ProductFeedFilters } from '../api';

export type QueryParams = Record<string, string | number | ReadonlyArray<string | number>>;

/**
 * The filters as request parameters: null, undefined and empty strings dropped, a true boolean written as 1.
 * Lists pass through as they are; axios writes them as a repeated key, which the server reads.
 *
 * @param filters The filters the list is asked for.
 * @returns The parameters for the request.
 */
export function pruneQueryParams(filters: ProductFeedFilters): QueryParams {
    const params: QueryParams = {};

    for (const [key, value] of Object.entries(filters)) {
        if (value === null || value === undefined || value === '') continue;
        if (typeof value === 'boolean') {
            if (value) params[key] = 1;
            continue;
        }
        params[key] = value;
    }

    return params;
}
