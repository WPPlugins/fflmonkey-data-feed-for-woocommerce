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

import { HOME_ROUTE, routeIdForPath } from '../lib/tab-sync';

/** A screen the shell draws in grey while the licence loads. */
export type LoadingScreen = 'transfers' | 'contributions' | 'checkout-account';

/** The screens with a skeleton of their own, by route id. */
const SCREENS_BY_ROUTE: Record<string, LoadingScreen> = {
    'ffl-checkout.transfers': 'transfers',
    'ffl-checkout.contributions': 'contributions',
    'ffl-checkout.settings': 'checkout-account',
};

/**
 * The screen whose skeleton stands in while the licence loads: the router's, or, while the router waits on the index
 * for the licence, the one the host opened the screens on.
 *
 * @param pathname The router's location.
 * @param requestedRoute The route id the host opened on, or null.
 * @returns The screen, or null for one the shell shows a plain loading line for.
 */
export function loadingScreenFor(pathname: string, requestedRoute: string | null): LoadingScreen | null {
    const routeId = routeIdForPath(pathname);
    const openingRoute = routeId === HOME_ROUTE ? requestedRoute : routeId;

    if (openingRoute === null) return null;

    return SCREENS_BY_ROUTE[openingRoute] ?? null;
}
