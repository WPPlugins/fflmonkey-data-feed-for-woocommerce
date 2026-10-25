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

import type { MerchantInventoryItem } from './api';
import { EMPTY_NEW_ROW, isSellingPrice, newRowRequest, type NewRowFields, type NewRowRequest } from './new-row-model';

/** Which field of the new row each grid column fills. */
const DRAFT_FIELD: Readonly<Record<string, keyof NewRowFields>> = {
    upc: 'upc',
    sku: 'sku',
    stock: 'stock',
    price: 'price',
    cost_price: 'costPrice',
    notes: 'notes',
};

/** What the new row does after an edit: wait for more, refuse it, or save it. */
export type DraftOutcome =
    | { kind: 'wait' }
    | { kind: 'duplicate'; upc: string }
    | { kind: 'not-a-price' }
    | { kind: 'save'; request: NewRowRequest };

/**
 * The new row with one cell changed, as typed and trimmed; a stock left blank reads 0.
 *
 * @param draft The new row so far.
 * @param column The grid column the merchant edited.
 * @param value What they entered.
 * @returns The new row, unchanged for a column it does not have.
 */
export function editDraft(draft: NewRowFields, column: string, value: unknown): NewRowFields {
    const field = DRAFT_FIELD[column];

    if (field === undefined) return draft;

    const typed = value === null || value === undefined ? '' : String(value).trim();

    return { ...draft, [field]: field === 'stock' && typed === '' ? '0' : typed };
}

/**
 * Whether nothing has been typed in the new row.
 *
 * @param draft The new row.
 * @returns True while it is as it started.
 */
export function isBlankDraft(draft: NewRowFields): boolean {
    return (Object.keys(EMPTY_NEW_ROW) as (keyof NewRowFields)[]).every(field => draft[field] === EMPTY_NEW_ROW[field]);
}

/**
 * What the new row does now: it saves once it has a UPC the grid does not hold and a selling price.
 *
 * @param draft The new row.
 * @param loadedUpcs The UPCs of the rows on the page.
 * @returns Wait, refuse the UPC, refuse the price, or save.
 */
export function draftOutcome(draft: NewRowFields, loadedUpcs: ReadonlySet<string>): DraftOutcome {
    if (draft.upc === '') return { kind: 'wait' };

    if (loadedUpcs.has(draft.upc)) return { kind: 'duplicate', upc: draft.upc };

    if (draft.price === '') return { kind: 'wait' };

    if (!isSellingPrice(draft.price)) return { kind: 'not-a-price' };

    return { kind: 'save', request: newRowRequest(draft) };
}

/**
 * A new row as the grid draws it, above the stored rows. A row not stored yet has no id of its own, so it carries its key
 * as a negative one, which tells the new rows apart.
 *
 * @param draft The new row.
 * @param key The new row's key among the rows being typed.
 * @returns A row in the stored rows' shape.
 */
export function draftRow(draft: NewRowFields, key = 0): MerchantInventoryItem {
    return {
        id: -key,
        upc: draft.upc,
        sku: draft.sku || null,
        stock: Number(draft.stock) || 0,
        price: draft.price,
        cost_price: draft.costPrice || null,
        notes: draft.notes || null,
        source: 'manual',
        updated_at: null,
    };
}

/**
 * Whether a row the grid draws has nothing typed in it.
 *
 * @param row The row.
 * @returns True for a row as a new row starts.
 */
export function isBlankRow(row: MerchantInventoryItem | undefined): boolean {
    if (!row) return true;

    return row.upc === '' && row.sku === null && row.stock === 0 && row.price === '' && row.cost_price === null && row.notes === null;
}

/**
 * The key of a new row the grid draws, from the negative id it carries.
 *
 * @param row The row.
 * @returns The key, or null for a stored row.
 */
export function draftKeyOf(row: MerchantInventoryItem | null | undefined): number | null {
    return row && row.id < 0 ? -row.id : null;
}

/**
 * The stored rows with the ones added on this page first, newest first, so a row just added sits right under the new row.
 * One the server did not send back in this page of rows is drawn from what its save answered.
 *
 * @param items The stored rows, as the server sent them.
 * @param added The rows added on this page, newest first, as their saves answered.
 * @returns The rows to draw.
 */
export function addedFirst(items: MerchantInventoryItem[], added: readonly MerchantInventoryItem[]): MerchantInventoryItem[] {
    if (added.length === 0) return items;

    const byUpc = new Map(items.map(item => [item.upc, item]));
    const addedUpcs = new Set(added.map(item => item.upc));

    return [...added.map(item => byUpc.get(item.upc) ?? item), ...items.filter(item => !addedUpcs.has(item.upc))];
}
