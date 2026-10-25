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
import { draftOutcome, draftRow, isBlankDraft } from './draft-row-model';
import { EMPTY_NEW_ROW, type NewRowFields, type NewRowRequest } from './new-row-model';

/** A row being typed above the stored rows: its key, what was typed, and the row the grid draws. */
export type Draft = { key: number; fields: NewRowFields; row: MerchantInventoryItem };

/**
 * What follows a new row's save: the row is done, its newer typing goes to the stored row, it stays as a row of its own, or
 * the newer typing cannot be sent and the row is done without it.
 */
export type AfterSave = { kind: 'done' } | { kind: 'resend'; fields: NewRowFields; request: NewRowRequest } | { kind: 'keep' } | { kind: 'dropped'; upc: string };

/**
 * A new row with nothing typed in it.
 *
 * @param key Its key.
 * @returns The row.
 */
export function blankDraft(key: number): Draft {
    return { key, fields: EMPTY_NEW_ROW, row: draftRow(EMPTY_NEW_ROW, key) };
}

/**
 * The new row with that key.
 *
 * @param drafts The rows being typed.
 * @param key The key.
 * @returns The row, or undefined once it is gone.
 */
export function draftFor(drafts: readonly Draft[], key: number): Draft | undefined {
    return drafts.find(draft => draft.key === key);
}

/**
 * The rows being typed with one row's fields changed.
 *
 * @param drafts The rows being typed.
 * @param key The row's key.
 * @param fields Its fields now.
 * @returns The rows.
 */
export function withFields(drafts: readonly Draft[], key: number, fields: NewRowFields): Draft[] {
    return drafts.map(draft => (draft.key === key ? { key, fields, row: draftRow(fields, key) } : draft));
}

/**
 * The rows being typed with a clean row added above the first one, once something is typed in it.
 *
 * @param drafts The rows being typed.
 * @param key The row typed in.
 * @param nextKey The key a clean row would take.
 * @returns The rows, one longer when the row typed in was the first.
 */
export function withRowBefore(drafts: readonly Draft[], key: number, nextKey: number): Draft[] {
    return drafts[0]?.key === key ? [blankDraft(nextKey), ...drafts] : [...drafts];
}

/**
 * The rows being typed without one, still starting on a clean row.
 *
 * @param drafts The rows being typed.
 * @param key The row to take out.
 * @param nextKey The key a clean row would take.
 * @returns The rows.
 */
export function withoutDraft(drafts: readonly Draft[], key: number, nextKey: number): Draft[] {
    const rest = drafts.filter(draft => draft.key !== key);
    const first = rest[0];

    return first && isBlankDraft(first.fields) ? rest : [blankDraft(nextKey), ...rest];
}

/**
 * Whether the row is the first one, the clean row new products start in.
 *
 * @param drafts The rows being typed.
 * @param key The row's key.
 * @returns True for the first row.
 */
export function isFirstDraft(drafts: readonly Draft[], key: number): boolean {
    return drafts[0]?.key === key;
}

/**
 * The UPCs typed in the other rows, which this row may not take too.
 *
 * @param drafts The rows being typed.
 * @param key The row asking.
 * @returns The UPCs.
 */
export function upcsTypedElsewhere(drafts: readonly Draft[], key: number): string[] {
    return drafts.filter(draft => draft.key !== key && draft.fields.upc !== '').map(draft => draft.fields.upc);
}

/**
 * What follows a new row's save, from what it sent and what the row reads now. Typing that landed while the save was in
 * flight goes to the row just stored when it still makes a row that can be saved, and is dropped, said so, when it does
 * not (a price cleared); a changed UPC is another product, so the row stays to be saved.
 *
 * @param sent The fields the save sent.
 * @param now The row's fields now, or undefined once it is gone.
 * @param knownUpcs The UPCs it may not take: those stored before the save, and those typed in the other new rows.
 * @returns Done, send the newer fields, keep the row, or done without the newer typing.
 */
export function afterSave(sent: NewRowFields, now: NewRowFields | undefined, knownUpcs: ReadonlySet<string>): AfterSave {
    if (now === undefined || isSameFields(now, sent)) return { kind: 'done' };

    if (now.upc !== sent.upc) return { kind: 'keep' };

    const outcome = draftOutcome(now, knownUpcs);

    return outcome.kind === 'save' ? { kind: 'resend', fields: now, request: outcome.request } : { kind: 'dropped', upc: sent.upc };
}

/**
 * Whether two new rows read the same in every field.
 *
 * @param first One row's fields.
 * @param second The other's.
 * @returns True when nothing differs.
 */
function isSameFields(first: NewRowFields, second: NewRowFields): boolean {
    return (Object.keys(first) as (keyof NewRowFields)[]).every(field => first[field] === second[field]);
}
