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

/** The UPC being typed in each new row, by the row's key, before the merchant enters it. */
export type TypedUpcs = ReadonlyMap<number, string>;

/** The grid's id for a new row, which carries the row's key. */
const NEW_ROW_ID = /^new-row-(\d+)$/;

/**
 * The UPC typed so far in a new row's open UPC editor.
 *
 * @param target Where the typing landed.
 * @returns The new row's key and the UPC as typed, or null for typing anywhere else.
 */
export function typedUpcAt(target: EventTarget | undefined): { key: number; upc: string } | null {
    if (!(target instanceof HTMLInputElement) || target.closest('.ag-cell[col-id="upc"]') === null) return null;

    const match = NEW_ROW_ID.exec(target.closest('[row-id]')?.getAttribute('row-id') ?? '');

    return match ? { key: Number(match[1]), upc: target.value } : null;
}

/**
 * The typed UPCs with one row's changed.
 *
 * @param typed The typed UPCs.
 * @param key The row's key.
 * @param upc What it holds now.
 * @returns The typed UPCs.
 */
export function withTypedUpc(typed: TypedUpcs, key: number, upc: string): TypedUpcs {
    if (typed.get(key) === upc) return typed;

    return new Map(typed).set(key, upc);
}

/**
 * The typed UPCs without one row's.
 *
 * @param typed The typed UPCs.
 * @param key The row's key.
 * @returns The typed UPCs.
 */
export function withoutTypedUpc(typed: TypedUpcs, key: number): TypedUpcs {
    if (!typed.has(key)) return typed;

    const next = new Map(typed);
    next.delete(key);

    return next;
}
