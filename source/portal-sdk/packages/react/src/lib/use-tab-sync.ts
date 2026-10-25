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

import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useNavigationType, type NavigateFunction } from 'react-router-dom';

import type { PortalHost } from '../../../core/src/index';
import { useHost } from '../host/context';
import { initialPathFor, pathForRouteId, queryOf, routeIdForPath, withQuery } from './tab-sync';

/** A ref whose value is read and written across renders. */
type Flag<T> = { current: T };

/** Where the router is: its path and its search, with the `?`. */
type RouterPlace = { pathname: string; search: string };

/**
 * Keeps the host's idea of the open screen and the router's in step, through `PortalHost.navigation`.
 *
 * @param product The licence's product: undefined until the licence arrives, an empty string for a licence with none.
 * @param landing Where the index sends this product when the host asked for nothing it can open, or null to stay.
 */
export function useTabSync(product: string | undefined, landing: string | null): void {
    const host = useHost();
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const hasAppliedInitial = useRef(false);
    const requestedRoute = useRef<string | null | undefined>(undefined);
    const requestedQuery = useRef('');

    if (requestedRoute.current === undefined) {
        requestedRoute.current = host.navigation.initial();
        requestedQuery.current = host.navigation.initialQuery?.() ?? '';
    }

    useOpenRequestedScreen({ host, product, landing, place: { pathname, search }, navigate, hasAppliedInitial, requestedRoute, requestedQuery });
    useReportMoves(host, { pathname, search }, hasAppliedInitial);
    useFollowHostHistory(host, { pathname, search }, navigate);
}

type OpenRequestedScreen = {
    host: PortalHost;
    product: string | undefined;
    landing: string | null;
    place: RouterPlace;
    navigate: NavigateFunction;
    hasAppliedInitial: Flag<boolean>;
    requestedRoute: Flag<string | null | undefined>;
    requestedQuery: Flag<string>;
};

/**
 * Once, as soon as the product is known: goes where the host asked, or to the landing from the index, or reports where the screens already are.
 *
 * @param sync The host, the product, the landing, the router's place, and the flags shared with the other jobs.
 */
function useOpenRequestedScreen({ host, product, landing, place, navigate, hasAppliedInitial, requestedRoute, requestedQuery }: OpenRequestedScreen): void {
    const { pathname } = place;

    useEffect(() => {
        if (hasAppliedInitial.current) return;
        if (product === undefined) return;

        hasAppliedInitial.current = true;

        const target = initialPathFor(requestedRoute.current ?? null, product, pathname, landing, requestedQuery.current);

        if (target && !isAlreadyAt(target, place)) {
            navigate(target, { replace: true });

            return;
        }

        tellHost(host, place, 'replace');
        // Runs when the product arrives; the place is read at that moment.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [product, landing, pathname, navigate, host]);
}

/**
 * After the first job: tells the host every move, `push` for a new screen and `replace` for one the router replaced or for a
 * new query on the same screen. A step back in the screens' history is a step back in the host's, where the host offers one.
 *
 * @param host The host told.
 * @param place The router's place.
 * @param hasAppliedInitial Whether the first job is done.
 */
function useReportMoves(host: PortalHost, place: RouterPlace, hasAppliedInitial: Flag<boolean>): void {
    const navigationType = useNavigationType();
    const { key } = useLocation();
    const reportedPathname = useRef(place.pathname);
    const reportedKey = useRef<string | null>(null);

    useEffect(() => {
        // The location the screens open on also reads as a POP; only a POP to another entry is a step back.
        const isStepBack = navigationType === 'POP' && reportedKey.current !== null && reportedKey.current !== key;
        reportedKey.current = key;

        if (!hasAppliedInitial.current) return;

        const isNewScreen = navigationType === 'PUSH' && place.pathname !== reportedPathname.current;
        reportedPathname.current = place.pathname;

        if (isStepBack && host.navigation.back) {
            host.navigation.back();

            return;
        }

        tellHost(host, place, isNewScreen ? 'push' : 'replace');
        // The place alone decides when this runs; `navigationType` and `key` change with it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [place.pathname, place.search, host]);
}

/**
 * Follows the host's Back and Forward, with the query the host kept for that entry.
 *
 * @param host The host listened to.
 * @param place The router's place.
 * @param navigate The router's navigate.
 */
function useFollowHostHistory(host: PortalHost, place: RouterPlace, navigate: NavigateFunction): void {
    const currentPlace = useRef(place);
    currentPlace.current = place;

    useEffect(
        () =>
            host.navigation.listen((route, query) => {
                const path = pathForRouteId(route) ?? '/';

                if (!isAtHostEntry(currentPlace.current, path, query)) {
                    navigate(withQuery(path, query), { replace: true });
                }
            }),
        [host, navigate],
    );
}

/**
 * Whether the router already shows a host's history entry. A host that keeps no query is matched on the path alone.
 *
 * @param place The router's place.
 * @param path The entry's path.
 * @param query The entry's query, an empty string for none, or undefined from a host that keeps none.
 * @returns True when no move is needed.
 */
function isAtHostEntry(place: RouterPlace, path: string, query: string | undefined): boolean {
    if (query === undefined) return place.pathname === path;

    return place.pathname + place.search === withQuery(path, query);
}

/**
 * Whether the router is already where a target points: the path alone for a target with no query, so a search the router
 * already holds is kept.
 *
 * @param target The path, with a query or without.
 * @param place The router's place.
 * @returns True when no move is needed.
 */
function isAlreadyAt(target: string, place: RouterPlace): boolean {
    return target.includes('?') ? target === place.pathname + place.search : target === place.pathname;
}

/**
 * Tells the host where the screens are, with the query only when there is one.
 *
 * @param host The host told.
 * @param place The router's place.
 * @param mode `push` for a new screen, `replace` otherwise.
 */
function tellHost(host: PortalHost, place: RouterPlace, mode: 'push' | 'replace'): void {
    const route = routeIdForPath(place.pathname);
    const query = queryOf(place.search);

    if (query === '') {
        host.navigation.moved(route, mode);

        return;
    }

    host.navigation.moved(route, mode, query);
}
