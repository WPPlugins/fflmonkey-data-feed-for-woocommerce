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

import type { MouseEvent } from 'react';
import { useHref, useLocation, useNavigate } from 'react-router-dom';

import { useHost } from '../host/context';
import { isBrowserClick } from '../layout/use-tab-link';
import { wasOpenedFromList } from '../lib/list-place';
import { queryOf, routeIdForPath } from '../lib/tab-sync';

/**
 * The way from a record's page back to its list, at the query the record's address carries: one step back in history when the
 * list's row opened the page, otherwise a move to the list.
 *
 * @param listPath The list's path.
 * @returns The host's URL for a new tab (the router's when the host has none), the link's click handler, and `goBack`.
 */
export function useListReturn(listPath: string) {
    const navigate = useNavigate();
    const { search, state } = useLocation();
    const { navigation } = useHost();
    const to = listPath + search;
    const routerHref = useHref(to);
    const isFromList = wasOpenedFromList(state);

    const goBack = () => {
        if (isFromList) {
            navigate(-1);

            return;
        }

        navigate(to);
    };

    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (isBrowserClick(event)) return;

        event.preventDefault();
        goBack();
    };

    return { href: navigation.href(routeIdForPath(listPath), queryOf(search)) ?? routerHref, onClick, goBack };
}
