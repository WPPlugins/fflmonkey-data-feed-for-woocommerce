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

import type { CellEditRequestEvent } from 'ag-grid-community';
import { useCallback } from 'react';
import { toast } from 'sonner';

import { api } from '../../redux/api';
import { useAppDispatch } from '../../redux/hooks';
import { useConfirm } from '../../shared/confirm-dialog';
import {
    useDeleteInventoryItemMutation,
    useUpsertInventoryItemMutation,
    type MerchantInventoryItem,
} from './api';
import { editedRowBody, requestErrorMessage } from './inventory-model';
import { t } from '../../i18n/index';

/** The PUT one row, as RTK Query hands it out. */
export type UpsertInventoryItem = ReturnType<typeof useUpsertInventoryItemMutation>[0];

type RowEditsOptions = {
    upsert: UpsertInventoryItem;
    /** Called with a row as the server stored it after an edit. */
    onSaved: (item: MerchantInventoryItem) => void;
    /** Called with the UPC of a row once it is deleted. */
    onDeleted: (upc: string) => void;
};

/**
 * Edits in the grid: a changed cell is saved at once, and Delete asks first.
 *
 * @param options The upsert the page shares with the new row, and what follows a saved edit and a delete.
 * @returns The cell save and the row delete.
 */
export function useRowEdits({ upsert, onSaved, onDeleted }: RowEditsOptions) {
    const [deleteItem] = useDeleteInventoryItemMutation();
    const confirm = useConfirm();
    const dispatch = useAppDispatch();

    const saveCell = async (event: CellEditRequestEvent<MerchantInventoryItem>) => {
        const row = event.data;
        const field = event.colDef.field;

        if (!row || !field) return;

        try {
            const answer = await upsert({ upc: row.upc, body: editedRowBody(row, field, event.newValue) }).unwrap();
            onSaved(answer.item);
            toast.success(t('Saved {upc}', { upc: row.upc }), { duration: 1500 });
        } catch (refusal) {
            toast.error(requestErrorMessage(refusal, t('Save failed')));
            dispatch(api.util.invalidateTags([{ type: 'Inventory', id: 'LIST' }]));
        }
    };

    const deleteRow = useCallback(
        async (upc: string) => {
            const isConfirmed = await confirm({
                title: t('Delete inventory row for UPC {upc}?', { upc }),
                confirmLabel: t('Delete'),
                destructive: true,
            });

            if (!isConfirmed) return;

            try {
                await deleteItem({ upc }).unwrap();
                onDeleted(upc);
                toast.success(t('Row deleted'));
            } catch (refusal) {
                toast.error(requestErrorMessage(refusal, 'Delete failed'));
            }
        },
        [confirm, deleteItem, onDeleted],
    );

    return { saveCell, deleteRow };
}
