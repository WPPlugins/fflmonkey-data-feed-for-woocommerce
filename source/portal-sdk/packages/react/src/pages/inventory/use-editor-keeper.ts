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

import type { GridApi, PinnedRowDataChangedEvent } from 'ag-grid-community';
import { useEffect, useMemo, useRef, type RefObject } from 'react';

import type { MerchantInventoryItem } from './api';
import { isHeldKey, replayKeys } from './held-keys';
import { editingDraftCell, resumeEditing, type DraftCell } from './new-row-focus';

/** The longest the keys are held, should the grid never say it redrew. */
const LONGEST_HOLD_MS = 400;

/**
 * Keeps the editor of a new row open across the grid's redraws. The grid ends every edit when its rows change, so the cell
 * being edited before a change gets its editor back after the redraw, and the keys pressed in between are held and given
 * to it, a barcode scanner's included.
 *
 * @param gridBox The grid's box, whose keys are held.
 * @returns Where the grid is learned from, the note taken before a change, the cell to expect, and the redraw's handler.
 */
export function useEditorKeeper(gridBox: RefObject<HTMLDivElement | null>) {
    const gridApi = useRef<GridApi<MerchantInventoryItem> | null>(null);
    const resumeAt = useRef<DraftCell | null>(null);
    const held = useRef<string[] | null>(null);
    const releaseTimer = useRef<number | null>(null);
    const isReleasing = useRef(false);

    useEffect(() => holdKeysIn(gridBox, held), [gridBox]);

    return useMemo(() => {
        // Keys pressed while the held ones are given back queue behind them, so the editor gets every key in order.
        const release = async () => {
            if (releaseTimer.current !== null) window.clearTimeout(releaseTimer.current);
            releaseTimer.current = null;
            if (isReleasing.current) return;

            isReleasing.current = true;
            const box = gridBox.current;
            while (box !== null && held.current !== null && held.current.length > 0) await replayKeys(box, held.current.splice(0));
            held.current = null;
            isReleasing.current = false;
        };

        const expect = (cell: DraftCell) => {
            resumeAt.current = cell;
            held.current = held.current ?? [];
            if (releaseTimer.current === null) releaseTimer.current = window.setTimeout(() => void release(), LONGEST_HOLD_MS);
        };

        return {
            /** The grid, from any of its events. */
            remember: (api: GridApi<MerchantInventoryItem>) => {
                gridApi.current = api;
            },
            /** Whether a cell of the new row with this key is being edited now. */
            isEditing: (key: number) => editingDraftCell(gridApi.current)?.key === key,
            /** Notes the cell being edited before the new rows change, and holds the keys until it is open again; a cell already noted stays until the redraw uses it. */
            noteEditingCell: () => {
                const cell = editingDraftCell(gridApi.current);
                if (cell !== null) expect(cell);
            },
            /** The cell the merchant is being moved to, to open after the next redraw, with the keys held until then. */
            expect,
            /** The grid drew the new rows again: the noted cell gets its editor back, then the keys held meanwhile. */
            pinnedRowsChanged: (event: PinnedRowDataChangedEvent<MerchantInventoryItem>) => {
                const cell = resumeAt.current;
                resumeAt.current = null;
                if (cell === null) return;

                window.setTimeout(() => {
                    resumeEditing(event.api, cell);
                    void release();
                }, 0);
            },
        };
    }, [gridBox]);
}

/**
 * Holds the keys pressed in the grid while a list of held keys is open, before the grid sees them.
 *
 * @param gridBox The grid's box.
 * @param held The keys held, or null while none are.
 * @returns What stops holding.
 */
function holdKeysIn(gridBox: RefObject<HTMLDivElement | null>, held: { current: string[] | null }): () => void {
    const hold = (event: KeyboardEvent) => {
        const box = gridBox.current;
        if (held.current === null || box === null || !event.composedPath().includes(box) || !isHeldKey(event)) return;

        event.preventDefault();
        event.stopPropagation();
        held.current.push(event.key);
    };

    window.addEventListener('keydown', hold, true);

    return () => window.removeEventListener('keydown', hold, true);
}
