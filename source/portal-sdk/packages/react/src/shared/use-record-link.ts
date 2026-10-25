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
import { OPENED_FROM_LIST, rememberListPlace } from '../lib/list-place';
import { queryOf, routeIdForPath } from '../lib/tab-sync';

/**
 * A link from a list's row to its record's page. The record's address carries the list's query, so the way back returns to the
 * same filters; a plain click remembers where the merchant was and is routed, and every other click is left to the browser.
 *
 * @param recordPath The record page's path, such as `/data-feed/product-feed/42`.
 * @param recordId The record's id, as its row's `data-record-id` holds it.
 * @returns The host's URL for a new tab (the router's when the host has none), and the click handler.
 */
export function useRecordLink(recordPath: string, recordId: string | number) {
    const navigate = useNavigate();
    const { pathname, search } = useLocation();
    const { navigation } = useHost();
    const to = recordPath + search;
    const routerHref = useHref(to);

    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (isBrowserClick(event)) return;

        event.preventDefault();
        rememberListPlace(pathname, { search, scrollTop: window.scrollY, recordId: String(recordId) });
        navigate(to, { state: OPENED_FROM_LIST });
    };

    return { href: navigation.href(routeIdForPath(recordPath), queryOf(search)) ?? routerHref, onClick };
}
