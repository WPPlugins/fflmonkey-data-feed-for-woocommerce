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

import type { GridApi, RowPinnedType } from 'ag-grid-community';

import type { MerchantInventoryItem } from './api';
import { draftKeyOf } from './draft-row-model';

/**
 * Whether the merchant is still in a new row after one of its cells stopped editing: another of its cells is editing, or
 * the grid holds the focus on another of its cells. A click lands the focus on mouse-down and starts the edit on mouse-up,
 * so between the two only the focus says where the merchant went.
 *
 * @param api The grid.
 * @param key The new row's key.
 * @param stoppedColumn The column whose edit stopped.
 * @param grid The grid's box, to tell a focus inside the grid from one that left it.
 * @returns True while the merchant is in another cell of that row.
 */
export function isStillInDraft(api: GridApi<MerchantInventoryItem>, key: number, stoppedColumn: string, grid: HTMLElement | null): boolean {
    const keyAt = (position: { rowIndex: number; rowPinned?: RowPinnedType }) => (
        position.rowPinned === 'top' ? draftKeyOf(api.getPinnedTopRow(position.rowIndex)?.data) : null
    );

    if (api.getEditingCells().some(cell => keyAt(cell) === key)) return true;

    const focused = api.getFocusedCell();
    if (!focused || keyAt(focused) !== key || focused.column.getColId() === stoppedColumn) return false;

    return grid !== null && hasFocusWithin(grid);
}

/** A cell of a new row: the row's key, which outlives its place, and the column. */
export type DraftCell = { key: number; column: string };

/**
 * The cell of a new row being edited now.
 *
 * @param api The grid, or null before it has said anything.
 * @returns The row's key and the column, or null when no new row's cell is being edited.
 */
export function editingDraftCell(api: GridApi<MerchantInventoryItem> | null): DraftCell | null {
    if (!api || api.isDestroyed()) return null;

    const cell = api.getEditingCells().find(position => position.rowPinned === 'top');
    if (!cell) return null;

    const key = draftKeyOf(api.getPinnedTopRow(cell.rowIndex)?.data);

    return key === null ? null : { key, column: cell.column.getColId() };
}

/**
 * Opens the editor again on a new row's cell wherever its row sits now, unless it is still open there.
 *
 * @param api The grid.
 * @param cell The row's key and the column.
 */
export function resumeEditing(api: GridApi<MerchantInventoryItem>, cell: DraftCell): void {
    if (api.isDestroyed()) return;

    for (let index = 0; index < api.getPinnedTopRowCount(); index++) {
        if (draftKeyOf(api.getPinnedTopRow(index)?.data) !== cell.key) continue;

        const isOpen = api.getEditingCells().some(
            position => position.rowPinned === 'top' && position.rowIndex === index && position.column.getColId() === cell.column,
        );
        // F2 puts the caret after what was typed instead of selecting it.
        if (!isOpen) api.startEditingCell({ rowIndex: index, colKey: cell.column, rowPinned: 'top', key: 'F2' });

        return;
    }
}

/**
 * Whether the focus is inside an element, which may sit in a shadow root.
 *
 * @param element The element.
 * @returns True when the focused element is the element or inside it.
 */
function hasFocusWithin(element: HTMLElement): boolean {
    const root = element.getRootNode() as Document | ShadowRoot;
    const active = root.activeElement;

    return active !== null && element.contains(active);
}
