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

import { HOME_ROUTE, pathForRouteId, routeBelongsToProduct, routeIdForPath } from '../../../core/src/routes';

export { HOME_ROUTE, pathForRouteId, routeBelongsToProduct, routeIdForPath };

/**
 * The route the host opened the screens on, when this licence can open it.
 *
 * @param route The route id from the host, or null.
 * @param product The licence's product.
 * @returns The route, or null for absent, unknown, or not this product's, all of which mean Home.
 */
export function openableRoute(route: string | null, product: string | undefined): string | null {
    if (!route || !pathForRouteId(route) || !routeBelongsToProduct(route, product)) {
        return null;
    }

    return route;
}

/**
 * Where the screens go once the licence arrives.
 *
 * @param requested The route id the host opened on, or null.
 * @param product The licence's product.
 * @param pathname Where the router is now.
 * @param landing The product's own first screen when that is not the index, or null.
 * @param requestedQuery The query the host opened that route with, or an empty string.
 * @returns The host's route with its query when openable, else the landing when the router is on the index, else null to stay put.
 */
export function initialPathFor(
    requested: string | null,
    product: string,
    pathname: string,
    landing: string | null,
    requestedQuery = '',
): string | null {
    const route = openableRoute(requested, product);
    const path = route ? pathForRouteId(route) : null;

    if (path) return withQuery(path, requestedQuery);

    return routeIdForPath(pathname) === HOME_ROUTE ? landing : null;
}

/**
 * A router search as the query a host keeps.
 *
 * @param search The router's `location.search`, with or without its `?`.
 * @returns The query without its `?`, or an empty string for none.
 */
export function queryOf(search: string): string {
    return search.startsWith('?') ? search.slice(1) : search;
}

/**
 * A path with a host's query added.
 *
 * @param path The screens' own path.
 * @param query The query without its `?`, or undefined or empty for none.
 * @returns The path, followed by `?` and the query when there is one.
 */
export function withQuery(path: string, query: string | undefined): string {
    return query ? `${path}?${query}` : path;
}
