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

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import type { TicketStatus } from '../api';

/** Pixels from the bottom within which the reader counts as at the newest message. */
const AT_BOTTOM = 80;

/**
 * Keeps the thread on its newest message: scrolled to the bottom when it opens, when a message arrives or the status moves while the reader is there, on the reader's own message, and held there as pictures load.
 *
 * @param code The ticket's code.
 * @param messageCount How many messages the thread shows.
 * @param status The ticket's status, or none while it loads.
 * @returns The thread's ref, its scroll and grow handlers, and a way to make the next scroll smooth.
 */
export function useThreadScroll(code: string, messageCount: number, status: TicketStatus | undefined) {
    const [scrollsSmoothly, setScrollsSmoothly] = useState(false);
    const thread = useRef<HTMLDivElement>(null);
    const isAtBottom = useRef(true);

    useLayoutEffect(() => {
        const element = thread.current;
        if (!element) return;
        if (!isAtBottom.current && !scrollsSmoothly) return;
        isAtBottom.current = true;
        if (typeof element.scrollTo === 'function') element.scrollTo({ top: element.scrollHeight, behavior: scrollsSmoothly ? 'smooth' : 'auto' });
        setScrollsSmoothly(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [code, messageCount, status]);

    const onScroll = useCallback(() => {
        const element = thread.current;
        if (element) isAtBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < AT_BOTTOM;
    }, []);

    const onGrow = useCallback(() => {
        const element = thread.current;
        if (element && isAtBottom.current) element.scrollTop = element.scrollHeight;
    }, []);

    return { thread, onScroll, onGrow, scrollSmoothlyNext: () => setScrollsSmoothly(true) };
}
