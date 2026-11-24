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

/** The route vocabulary: one id per screen, shared by every host and by the screens, mapped to the screens' own paths. */
const ROUTES: Record<string, string> = {
    home: '/',
    'data-feed.distributors': '/data-feed/distributors',
    'data-feed.product-feed': '/data-feed/product-feed',
    'data-feed.pricing-rules': '/data-feed/pricing-rules',
    'data-feed.restrictions': '/data-feed/restrictions',
    'data-feed.in-house-inventory': '/data-feed/in-house-inventory',
    // FastBound, an add-on of Data Feed: a tab only where the host supplies it (`PortalHost.extraTabs`).
    'data-feed.fastbound': '/data-feed/fastbound',
    // The API keys ids have no tab; each opens a screen that points to the FFL Monkey account, where keys are managed.
    'data-feed.api-keys': '/data-feed/api-keys',
    'data-feed.category-mappings': '/data-feed/category-mappings',
    'data-feed.settings': '/data-feed/settings',
    'data-feed.support': '/data-feed/support',
    'ffl-checkout.transfers': '/ffl-checkout/transfers',
    'ffl-checkout.settings': '/ffl-checkout/settings',
    'ffl-checkout.contributions': '/ffl-checkout/contributions',
    'ffl-checkout.api-keys': '/ffl-checkout/api-keys',
    'ffl-checkout.support': '/ffl-checkout/support',
};

/** The id of the index screen. */
export const HOME_ROUTE = 'home';

/** A record id: digits, no leading zero, at most 18 of them. */
const RECORD_ID = /^[1-9][0-9]{0,17}$/;

/** A support ticket's code, lowercase. */
const TICKET_CODE = /^[a-z0-9]{4}-[a-z0-9]{4}$/;

/** The screens whose path may be followed by a record, and what a record's id looks like there. */
const DETAIL_ROUTES: Readonly<Record<string, RegExp>> = {
    'data-feed.product-feed': RECORD_ID,
    'data-feed.pricing-rules': RECORD_ID,
    'data-feed.restrictions': RECORD_ID,
    'data-feed.support': TICKET_CODE,
    'ffl-checkout.support': TICKET_CODE,
};

/**
 * Whether `recordId` is a record of the screen `route`.
 *
 * @param route A screen's route id.
 * @param recordId The segment after the screen's path.
 * @returns True when the screen has detail pages and the segment fits their id shape.
 */
function isRecord(route: string, recordId: string): boolean {
    return DETAIL_ROUTES[route]?.test(recordId) === true;
}

/**
 * The only check a host makes on a route id: lowercase segments joined by `.` or `-`, at most 64 characters.
 *
 * @param route The id to check.
 * @returns True when the id has the shape, whatever it names.
 */
export function isRouteShape(route: string): boolean {
    return route.length <= 64 && /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(route);
}

/**
 * The route id for a path, with its record id where the screen has detail pages.
 *
 * @param pathname The screens' own path.
 * @returns The id, or `home` when nothing matches; anything deeper than one record segment reports the screen.
 */
export function routeIdForPath(pathname: string): string {
    const path = pathname.replace(/\/+$/, '') || '/';
    const match = longestMatchingScreen(path);

    if (!match) return HOME_ROUTE;

    const [route, screenPath] = match;
    const recordId = path.slice(screenPath.length + 1);

    return isRecord(route, recordId) ? `${route}.${recordId}` : route;
}

/**
 * The screen whose path is the longest prefix of `path`, the index excluded.
 *
 * @param path A normalised path, with no trailing slash.
 * @returns The route id and its path, or undefined.
 */
function longestMatchingScreen(path: string): [string, string] | undefined {
    return Object.entries(ROUTES)
        .filter(([, screenPath]) => screenPath !== '/' && (path === screenPath || path.startsWith(`${screenPath}/`)))
        .sort(([, first], [, second]) => second.length - first.length)[0];
}

/**
 * The path for a route id.
 *
 * @param route A screen's id, with or without a record id as its last segment.
 * @returns The path, or null when the id is not one of ours.
 */
export function pathForRouteId(route: string): string | null {
    const exact = ROUTES[route];

    if (exact) return exact;

    const lastDot = route.lastIndexOf('.');

    if (lastDot < 1) return null;

    const screen = route.slice(0, lastDot);
    const recordId = route.slice(lastDot + 1);

    if (!isRecord(screen, recordId)) return null;

    const path = ROUTES[screen];

    return path ? `${path}/${recordId}` : null;
}

/**
 * Whether this licence's product can open this screen.
 *
 * @param route A route id.
 * @param product The licence's product (`data_feed`, `ffl_checkout`), or undefined.
 * @returns True for Home always, else only when the id's first segment is the product.
 */
export function routeBelongsToProduct(route: string, product: string | undefined): boolean {
    if (route === HOME_ROUTE) return true;
    if (!product) return false;

    return route.split('.')[0] === product.replace(/_/g, '-');
}
