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
import { useLocation, useNavigate } from 'react-router-dom';

import { useHost } from '../host/context';
import { routeIdForPath } from '../lib/tab-sync';

/**
 * A nav tab's href from the host, whether it is the open one, and a click handler that routes a plain click and leaves every other to the browser.
 *
 * @param to The screens' own path.
 * @param isExact Whether only the exact path counts as open (the index).
 * @returns The host's URL for the screen or null, `isActive`, and `onClick`.
 */
export function useTabLink(to: string, isExact: boolean) {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { navigation } = useHost();

    const href = navigation.href(routeIdForPath(to));
    const isActive = isTabActive(pathname, to, isExact);

    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (isBrowserClick(event)) return;

        event.preventDefault();
        navigate(to);
    };

    return { href, isActive, onClick };
}

/**
 * NavLink's rule: exact for the index, prefix for everything else, so a detail page keeps its parent tab lit.
 *
 * @param pathname The router's location.
 * @param to The tab's path.
 * @param isExact Whether only the exact path counts.
 * @returns True when the tab is the open one.
 */
export function isTabActive(pathname: string, to: string, isExact: boolean): boolean {
    const path = pathname.replace(/\/+$/, '') || '/';
    const target = to.replace(/\/+$/, '') || '/';

    return isExact ? path === target : path === target || path.startsWith(`${target}/`);
}

/**
 * Whether a click belongs to the browser: already handled, with a modifier, or from a non-primary button.
 *
 * @param event The click.
 * @returns True to leave the click to the browser.
 */
export function isBrowserClick(event: MouseEvent<HTMLAnchorElement>): boolean {
    return event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
