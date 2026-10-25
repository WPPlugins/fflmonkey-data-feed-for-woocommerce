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

import { useCallback, useState } from 'react';

import type { MerchantInventoryItem } from './api';

/** The rows added on this page, as the grid draws them first. */
export type AddedRows = ReturnType<typeof useAddedRows>;

/**
 * The rows the new row added on this page, newest first, kept in step with the grid: an edit to one replaces its copy with
 * the save's answer, and a delete drops it, so a row the server's page of rows does not hold is still drawn as it is.
 *
 * @returns The rows, and what an add, a saved edit and a delete do to them.
 */
export function useAddedRows() {
    const [added, setAdded] = useState<MerchantInventoryItem[]>([]);

    return {
        added,
        add: useCallback((item: MerchantInventoryItem) => setAdded(previous => [item, ...previous.filter(other => other.upc !== item.upc)]), []),
        update: useCallback((item: MerchantInventoryItem) => setAdded(previous => previous.map(other => (other.upc === item.upc ? item : other))), []),
        remove: useCallback((upc: string) => setAdded(previous => previous.filter(other => other.upc !== upc)), []),
    };
}
