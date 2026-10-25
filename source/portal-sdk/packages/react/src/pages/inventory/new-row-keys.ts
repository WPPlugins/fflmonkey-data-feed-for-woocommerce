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

import type { GridApi, SuppressKeyboardEventParams } from 'ag-grid-community';

import type { MerchantInventoryItem } from './api';

/** The last field of a row: Enter there goes up to the clean row for the next product. */
const LAST_FIELD = 'notes';

/**
 * Enter in a new row moves to its next field, the way Tab does, and from its last field up to the clean row for the next
 * product. In the clean row's last field, and everywhere outside the new rows, Enter keeps the grid's own meaning.
 *
 * @param toCleanRow Closes the edit and opens the clean row's UPC.
 * @returns The grid's keyboard check: true when the key was taken here, so the grid does nothing more with it.
 */
export function enterMover(toCleanRow: (api: GridApi<MerchantInventoryItem>) => void) {
    return (params: SuppressKeyboardEventParams<MerchantInventoryItem>): boolean => {
        const { event, editing, node, column, api } = params;

        if (event.type !== 'keydown' || event.key !== 'Enter' || event.shiftKey || !editing || node.rowPinned !== 'top') return false;

        if (column.getColId() !== LAST_FIELD) {
            api.tabToNextCell();

            return true;
        }

        if (node.rowIndex === 0) return false;

        toCleanRow(api);

        return true;
    };
}

/**
 * Whether a key press types into a cell: a character, or a paste.
 *
 * @param event The key press, or null when the grid has none.
 * @returns True for typing.
 */
export function isTyping(event: Event | null | undefined): boolean {
    if (!(event instanceof KeyboardEvent)) return false;

    if (event.ctrlKey || event.metaKey) return event.key.toLowerCase() === 'v';

    return event.key.length === 1;
}
