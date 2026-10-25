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

import { useState } from 'react';
import type { DragEvent } from 'react';

/** What `useRuleDrag` returns. */
export type RuleDrag = ReturnType<typeof useRuleDrag>;

/**
 * Dragging a row to a new place in the list: which row is held, which row it is over, and the drop.
 *
 * @param move Moves the rule at one position to another.
 * @returns The two positions and the handlers for each drag event.
 */
export function useRuleDrag(move: (from: number, to: number) => void) {
    const [dragFrom, setDragFrom] = useState<number | null>(null);
    const [dragOver, setDragOver] = useState<number | null>(null);

    const endDrag = () => {
        setDragFrom(null);
        setDragOver(null);
    };

    return {
        dragFrom,
        dragOver,
        startDrag: (index: number) => setDragFrom(index),
        dragOverRow: (event: DragEvent, index: number) => {
            event.preventDefault();
            setDragOver(index);
        },
        endDrag,
        drop: (event: DragEvent, index: number) => {
            event.preventDefault();
            if (dragFrom !== null) move(dragFrom, index);
            setDragFrom(null);
            setDragOver(null);
        },
    };
}
