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

import type { SelectionChangedEvent } from 'ag-grid-community';
import { useState } from 'react';
import { toast } from 'sonner';

import { useConfirm } from '../../shared/confirm-dialog';
import { useDeleteInventoryItemMutation, type MerchantInventoryItem } from './api';
import { deleteOutcome } from './row-selection-words';
import { t, tn } from '../../i18n/index';

/**
 * The rows ticked in the grid's first column, and deleting them together: one confirmation, then one delete per row.
 *
 * @param onDeleted What a deleted row does to the rows added on this page.
 * @returns How many rows are ticked, whether they are being deleted, the grid's selection handler and the delete.
 */
export function useRowSelection(onDeleted: (upc: string) => void) {
    const [selectedUpcs, setSelectedUpcs] = useState<string[]>([]);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteItem] = useDeleteInventoryItemMutation();
    const confirm = useConfirm();

    const selectionChanged = (event: SelectionChangedEvent<MerchantInventoryItem>) => {
        setSelectedUpcs(event.api.getSelectedRows().map(row => row.upc));
    };

    const deleteSelected = async () => {
        const upcs = selectedUpcs;
        const isConfirmed = await confirm({
            title: tn('Delete {count} inventory row?', 'Delete {count} inventory rows?', upcs.length),
            confirmLabel: t('Delete'),
            destructive: true,
        });

        if (!isConfirmed) return;

        setIsDeleting(true);
        const deleted = await deleteEach(upcs);
        setIsDeleting(false);
        setSelectedUpcs([]);

        const outcome = deleteOutcome(deleted, upcs.length);

        if (outcome.isFailure) {
            toast.error(outcome.sentence);
            return;
        }

        toast.success(outcome.sentence);
    };

    /**
     * Deletes the rows one after another.
     *
     * @param upcs The rows' UPCs.
     * @returns How many were deleted.
     */
    const deleteEach = async (upcs: string[]): Promise<number> => {
        let deleted = 0;

        for (const upc of upcs) {
            try {
                await deleteItem({ upc }).unwrap();
                onDeleted(upc);
                deleted += 1;
            } catch {
                // Counted as not deleted; the toast says how many were.
            }
        }

        return deleted;
    };

    return { count: selectedUpcs.length, isDeleting, selectionChanged, deleteSelected };
}

/** The ticked rows, as the page hands them to its views. */
export type RowSelection = ReturnType<typeof useRowSelection>;
