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

import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { scrollRecordIntoView } from '../lib/dom';
import { findListPlace, forgetListPlace } from '../lib/list-place';

/**
 * Puts a list back where the merchant left it for one of its records: the window scrolled as it was, and that record's row in
 * view. Only when the list is back at the search it was left at.
 *
 * @param isReady Whether the list's rows are on screen.
 * @returns The ref for the element holding the rows, each marked with `data-record-id`.
 */
export function useListPlace<T extends HTMLElement = HTMLDivElement>(isReady: boolean) {
    const { pathname, search } = useLocation();
    const listRef = useRef<T>(null);
    const [place] = useState(() => findListPlace(pathname, search));
    const isRestored = useRef(false);

    useLayoutEffect(() => {
        if (place === null || !isReady || isRestored.current) return;

        isRestored.current = true;
        forgetListPlace(pathname);
        window.scrollTo(0, place.scrollTop);
        scrollRecordIntoView(listRef.current, place.recordId);
    }, [place, isReady, pathname]);

    return listRef;
}
