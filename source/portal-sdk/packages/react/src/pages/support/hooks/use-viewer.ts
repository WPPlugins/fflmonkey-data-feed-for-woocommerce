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

import { useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';

import { useNativeDialog } from '../../../shared/use-native-dialog';

/** Horizontal travel, in pixels, that counts as a swipe. */
const SWIPE = 48;

/**
 * The viewer's native dialog, kept open while a file is chosen, and its place among the files.
 *
 * @param openIndex Which file to open, or null for closed.
 * @param count How many files there are.
 * @returns The dialog's ref, whether it is open or still fading out, which file is shown, and the keyboard and touch handlers.
 */
export function useViewer(openIndex: number | null, count: number) {
    const dialog = useRef<HTMLDialogElement>(null);
    const touchStartX = useRef<number | null>(null);
    const [index, setIndex] = useState(openIndex ?? 0);
    const [seededFor, setSeededFor] = useState(openIndex);
    const isOpen = openIndex !== null;

    if (openIndex !== seededFor) {
        setSeededFor(openIndex);
        if (openIndex !== null) setIndex(openIndex);
    }

    const isShown = useNativeDialog(dialog, isOpen);

    const step = (delta: number) => setIndex(current => (count < 2 ? current : (current + delta + count) % count));
    const shown = count === 0 ? 0 : Math.min(Math.max(index, 0), count - 1);

    return {
        dialog,
        isOpen,
        /** Whether the file shows: while open, and while the viewer fades out. */
        isShown,
        shown,
        show: setIndex,
        step,
        handlers: {
            onKeyDown: (event: KeyboardEvent) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                event.preventDefault();
                step(event.key === 'ArrowRight' ? 1 : -1);
            },
            onTouchStart: (event: TouchEvent) => {
                touchStartX.current = event.touches[0]?.clientX ?? null;
            },
            onTouchEnd: (event: TouchEvent) => {
                const start = touchStartX.current;
                touchStartX.current = null;
                if (start === null) return;
                const delta = (event.changedTouches[0]?.clientX ?? start) - start;
                if (Math.abs(delta) >= SWIPE) step(delta < 0 ? 1 : -1);
            },
        },
    };
}
