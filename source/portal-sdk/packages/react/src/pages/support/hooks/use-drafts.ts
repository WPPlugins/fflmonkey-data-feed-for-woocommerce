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

import { useEffect, useReducer, useRef } from 'react';

import type { Drafts } from '../lib/draft';
import { DraftStore } from '../lib/draft-store';

/**
 * Unsent messages per ticket, their files uploading in the background, kept for as long as the screen is open.
 *
 * @returns The drafts, one object for the screen's whole life.
 */
export function useDrafts(): Drafts {
    const [, redraw] = useReducer((count: number) => count + 1, 0);
    const store = useRef<DraftStore | null>(null);

    if (store.current === null) store.current = new DraftStore(redraw);

    const drafts = store.current;

    useEffect(() => () => drafts.abortAll(), [drafts]);

    return drafts;
}
