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

import { createContext, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { typedUpcAt, withoutTypedUpc, withTypedUpc, type TypedUpcs } from './typed-upc';

/** How long typing rests before the UPC typed so far is looked up. */
const TYPING_REST_MS = 250;

/** The UPC being typed in each new row, for its Image and Name columns. */
export const TypedUpcsContext = createContext<TypedUpcs>(new Map());

/** The UPCs being typed in the new rows, and how a row's is dropped. */
export type TypedUpcsState = ReturnType<typeof useTypedUpcs>;

/**
 * Follows the UPC typed in a new row's open UPC editor, once typing rests, so the row can show its product before the
 * merchant enters it.
 *
 * @param gridBox The grid's box, whose typing is followed.
 * @returns The typed UPCs, and what drops a row's once its edit stops.
 */
export function useTypedUpcs(gridBox: RefObject<HTMLDivElement | null>) {
    const [typed, setTyped] = useState<TypedUpcs>(() => new Map());
    const timers = useRef(new Map<number, number>());

    useEffect(() => followTyping(gridBox, timers.current, (key, upc) => setTyped(previous => withTypedUpc(previous, key, upc))), [gridBox]);

    const forget = useCallback((key: number | null) => {
        if (key === null) return;

        window.clearTimeout(timers.current.get(key));
        timers.current.delete(key);
        setTyped(previous => withoutTypedUpc(previous, key));
    }, []);

    return useMemo(() => ({ typed, forget }), [typed, forget]);
}

/**
 * Listens for typing in the grid's box, and reports a new row's UPC once typing in it rests.
 *
 * @param gridBox The grid's box.
 * @param timers The pending reports, by row key.
 * @param report Called with the row's key and its UPC as typed.
 * @returns What stops listening.
 */
function followTyping(
    gridBox: RefObject<HTMLDivElement | null>,
    timers: Map<number, number>,
    report: (key: number, upc: string) => void,
): () => void {
    const listener = (event: Event) => {
        const box = gridBox.current;
        const path = event.composedPath();
        if (box === null || !path.includes(box)) return;

        const typing = typedUpcAt(path[0]);
        if (typing === null) return;

        window.clearTimeout(timers.get(typing.key));
        timers.set(typing.key, window.setTimeout(() => {
            timers.delete(typing.key);
            report(typing.key, typing.upc);
        }, TYPING_REST_MS));
    };

    window.addEventListener('input', listener, true);

    return () => {
        window.removeEventListener('input', listener, true);
        timers.forEach(timer => window.clearTimeout(timer));
        timers.clear();
    };
}
