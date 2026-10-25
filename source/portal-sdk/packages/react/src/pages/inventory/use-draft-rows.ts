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

import type { CellEditingStoppedEvent, CellKeyDownEvent, GridApi } from 'ag-grid-community';
import { useCallback, useRef, useState, type RefObject } from 'react';
import { toast } from 'sonner';

import type { MerchantInventoryItem } from './api';
import { draftKeyOf, draftOutcome, isBlankDraft } from './draft-row-model';
import { afterSave, draftFor, isFirstDraft, upcsTypedElsewhere, type AfterSave, type Draft } from './draft-rows-model';
import type { NewRowFields, NewRowRequest } from './new-row-model';
import { requestErrorMessage } from './inventory-model';
import { isStillInDraft } from './new-row-focus';
import { isTyping } from './new-row-keys';
import { useDraftList } from './use-draft-list';
import { useEditorKeeper } from './use-editor-keeper';
import type { UpsertInventoryItem } from './use-row-edits';
import { t } from '../../i18n/index';

/** The rows typed at the top of the grid, as the page draws and edits them. */
export type DraftRows = ReturnType<typeof useDraftRows>;

type DraftRowsOptions = {
    upsert: UpsertInventoryItem;
    /** The UPCs of the rows on the page and those it added, which a new row may not take. */
    loadedUpcs: ReadonlySet<string>;
    /** Called with the stored row once the server holds it. */
    onAdded: (item: MerchantInventoryItem) => void;
    /** The grid's box, to tell a click on another cell of the row from leaving the grid. */
    gridBox: RefObject<HTMLDivElement | null>;
};

/**
 * The rows typed at the top of the grid, always starting on a clean one: typing in the clean row adds another above it. Each
 * edit fills its row, and a row with a UPC and a price saves when the merchant leaves it, so moving from one of its cells
 * to another never saves it from under them; a row left with nothing in it goes.
 *
 * @param options The upsert the page shares with the grid's edits, the UPCs already taken, and what follows an add.
 * @returns The rows to draw, the typing, the edit, the end of an edit, the move to the clean row, the discard, the redraw, and
 * whether the grid was started.
 */
export function useDraftRows({ upsert, loadedUpcs, onAdded, gridBox }: DraftRowsOptions) {
    const keeper = useEditorKeeper(gridBox);
    const list = useDraftList(keeper.noteEditingCell);
    const [isStarted, setIsStarted] = useState(false);
    // A row whose UPC changed during its save is saved once that save ends, unless the merchant is still typing in it.
    const save = useDraftSave(upsert, list.latest, loadedUpcs, onAdded, {
        done: list.remove,
        kept: key => {
            if (!keeper.isEditing(key)) leaveDraft(list, key, save);
        },
    });

    return {
        rows: list.rows,
        isStarted,
        start: () => setIsStarted(true),
        /** A key typed in a new row: in the first one, a clean row appears above it once the key has landed. */
        keyDown: (event: CellKeyDownEvent<MerchantInventoryItem>) => {
            keeper.remember(event.api);
            const key = draftKeyOf(event.data);
            if (event.rowPinned === 'top' && key !== null && isTyping(event.event)) window.setTimeout(() => list.typedIn(key), 0);
        },
        edit: (key: number, column: string, value: unknown) => list.edit(key, column, value, loadedUpcs),
        /** A cell of a new row stopped editing: saves the row unless the merchant went to another of its cells. */
        editingStopped: (event: CellEditingStoppedEvent<MerchantInventoryItem>) => {
            keeper.remember(event.api);
            const key = draftKeyOf(event.data);
            if (event.rowPinned !== 'top' || key === null) return;
            window.setTimeout(() => {
                if (!isStillInDraft(event.api, key, event.column.getColId(), gridBox.current)) leaveDraft(list, key, save);
            }, 0);
        },
        /** From a row's last field to the clean row: the edit closes, and the clean row's UPC opens and stays open across the redraw. */
        toCleanRow: useCallback((api: GridApi<MerchantInventoryItem>) => {
            const clean = list.latest.current[0];
            if (!clean) return;

            keeper.expect({ key: clean.key, column: 'upc' });
            api.stopEditing();
            api.startEditingCell({ rowIndex: 0, colKey: 'upc', rowPinned: 'top', key: 'F2' });
        }, [keeper, list.latest]),
        discard: list.remove,
        pinnedRowsChanged: keeper.pinnedRowsChanged,
    };
}

/**
 * The merchant left a new row: one with something in it saves, one with nothing in it goes unless it is the clean row.
 *
 * @param list The new rows.
 * @param key The row left.
 * @param save The row's save.
 */
function leaveDraft(list: ReturnType<typeof useDraftList>, key: number, save: (key: number) => Promise<void>): void {
    const draft = draftFor(list.latest.current, key);
    if (!draft) return;

    if (!isBlankDraft(draft.fields)) {
        void save(key);

        return;
    }

    if (!isFirstDraft(list.latest.current, key)) list.remove(key);
}

/**
 * A new row's save: once it has a UPC no other row holds and a selling price, one request per row at a time; the row is
 * kept as typed when refused. Typing that lands while it is in flight goes to the stored row before the row leaves, and
 * typing that cannot be sent is said to be left out.
 *
 * @param upsert The upsert.
 * @param latest The rows as last typed.
 * @param knownUpcs The UPCs already stored.
 * @param onAdded Called with the stored row once the server holds it.
 * @param after Called with the row's key once its save ends: done when nothing typed in it is left to send, kept when its
 * UPC changed meanwhile.
 * @returns The save, which does nothing while the row cannot be saved or its save is running.
 */
function useDraftSave(
    upsert: UpsertInventoryItem,
    latest: { current: Draft[] },
    knownUpcs: ReadonlySet<string>,
    onAdded: (item: MerchantInventoryItem) => void,
    after: { done: (key: number) => void; kept: (key: number) => void },
) {
    const saving = useRef(new Set<number>());

    return async (key: number) => {
        const draft = draftFor(latest.current, key);
        if (!draft || saving.current.has(key)) return;

        const outcome = draftOutcome(draft.fields, new Set([...knownUpcs, ...upcsTypedElsewhere(latest.current, key)]));
        if (outcome.kind !== 'save') return;

        saving.current.add(key);
        let next: AfterSave['kind'] | null = null;
        try {
            const saved = await sendUntilSettled(upsert, { latest, key, knownUpcs }, draft.fields, outcome.request);
            toast.success(t('Row added'));
            onAdded(saved.item);
            next = saved.next.kind;
            if (saved.next.kind === 'dropped') toast.error(t('Saved {upc} without your last change: change it in its own row.', { upc: saved.next.upc }));
        } catch (refusal) {
            toast.error(requestErrorMessage(refusal, t('Add failed')));
        } finally {
            saving.current.delete(key);
        }

        if (next === 'keep') after.kept(key);
        else if (next !== null) after.done(key);
    };
}

/**
 * Sends a new row, then whatever was typed in it while that was in flight, until the stored row holds the latest typing.
 *
 * @param upsert The upsert.
 * @param row The rows as last typed, the row's key, and the UPCs stored before the save.
 * @param fields The fields the first request carries.
 * @param request The first request.
 * @returns The stored row as last answered, and what follows for the new row.
 */
async function sendUntilSettled(
    upsert: UpsertInventoryItem,
    row: { latest: { current: Draft[] }; key: number; knownUpcs: ReadonlySet<string> },
    fields: NewRowFields,
    request: NewRowRequest,
): Promise<{ item: MerchantInventoryItem; next: Exclude<AfterSave, { kind: 'resend' }> }> {
    let sent = fields;
    let answer = await upsert({ upc: request.upc, body: request.body }).unwrap();

    for (;;) {
        const known = new Set([...row.knownUpcs, ...upcsTypedElsewhere(row.latest.current, row.key)]);
        const next = afterSave(sent, draftFor(row.latest.current, row.key)?.fields, known);
        if (next.kind !== 'resend') return { item: answer.item, next };

        sent = next.fields;
        answer = await upsert({ upc: next.request.upc, body: next.request.body }).unwrap();
    }
}
