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

import agGridCss from 'ag-grid-community/styles/ag-grid.css?inline';
import agThemeCss from 'ag-grid-community/styles/ag-theme-quartz.css?inline';
import type { CellEditRequestEvent, CellEditingStoppedEvent } from 'ag-grid-community';
import { useMemo, useRef } from 'react';

import { useScopedStyles } from '../../styles/scoped';
import { useAccountApiKeysLink } from '../api-keys/use-account-api-keys-link';
import { useGetInventoryQuery, useUpsertInventoryItemMutation, type MerchantInventoryItem } from './api';
import { addedFirst, draftKeyOf } from './draft-row-model';
import { loadFailureMessage, managedFastBoundRows } from './inventory-model';
import { OFFER_FASTBOUND } from './offer-fastbound';
import { useCsvExport } from './use-csv-export';
import { useCsvImport } from './use-csv-import';
import { useFastBound } from './use-fast-bound';
import { useFastBoundOpener } from './use-fast-bound-opener';
import { useAddedRows } from './use-added-rows';
import { useDraftRows } from './use-draft-rows';
import { useGridLocaleText } from './use-grid-locale-text';
import { useInventoryColumns } from './use-inventory-columns';
import { useRowEdits } from './use-row-edits';
import { useRowSelection } from './use-row-selection';
import { useTypedUpcs } from './use-typed-upcs';

/**
 * The In-house inventory page's state: the rows and the new rows above them, the grid's sheet and columns, FastBound, the CSV
 * transfers, and where API keys are made.
 *
 * @returns Everything the page's views render and call.
 */
export function useInventoryPage() {
    const pageBox = useRef<HTMLDivElement>(null);
    const gridBox = useRef<HTMLDivElement>(null);
    useScopedStyles(pageBox, 'ag-grid', `${agGridCss}\n${agThemeCss}`);

    const { currentData, isFetching, isError, error } = useGetInventoryQuery({ perPage: 100 });
    const fastBound = useFastBound({ skip: !OFFER_FASTBOUND || !currentData });
    const [upsert] = useUpsertInventoryItemMutation();
    const fastBoundDialog = useFastBoundOpener();
    const csvImport = useCsvImport();
    const csvExport = useCsvExport();
    const addedRows = useAddedRows();
    const rowEdits = useRowEdits({ upsert, onSaved: addedRows.update, onDeleted: addedRows.remove });
    const selection = useRowSelection(addedRows.remove);
    const loadedUpcs = useMemo(
        () => new Set([...(currentData?.items ?? []), ...addedRows.added].map(item => item.upc)),
        [currentData, addedRows.added],
    );
    const newRows = useDraftRows({ upsert, loadedUpcs, onAdded: addedRows.add, gridBox });
    const typedUpcs = useTypedUpcs(gridBox);
    const columns = useInventoryColumns(rowEdits.deleteRow, newRows.discard, newRows.toCleanRow);
    const localeText = useGridLocaleText();
    const saveCell = (event: CellEditRequestEvent<MerchantInventoryItem>) => (event.rowPinned === 'top'
        ? newRows.edit(draftKeyOf(event.data) ?? 0, event.colDef.field ?? '', event.newValue)
        : rowEdits.saveCell(event));
    const editingStopped = (event: CellEditingStoppedEvent<MerchantInventoryItem>) => {
        if (event.rowPinned === 'top') typedUpcs.forget(draftKeyOf(event.data));
        newRows.editingStopped(event);
    };
    const apiKeysLink = useAccountApiKeysLink();

    return {
        /** The page's box, from the skeleton on, where the grid's sheet attaches before the grid starts. */
        pageBox,
        gridBox,
        data: currentData,
        /** The stored rows, the ones added on this page first. */
        rows: currentData ? addedFirst(currentData.items, addedRows.added) : [],
        isLoading: isFetching && !currentData,
        isError,
        loadFailure: loadFailureMessage(error),
        fastBound,
        fastBoundDialog,
        isFastBoundOfferable: fastBound.data !== undefined && fastBound.connection === null,
        managedFastBoundRows: currentData ? managedFastBoundRows(currentData) : null,
        csvImport,
        csvExport,
        newRows,
        columns,
        localeText,
        /** The UPC being typed in each new row, before it is entered. */
        typedUpcs: typedUpcs.typed,
        saveCell,
        /** A cell stopped editing: a new row's typed UPC gives way to what was entered. */
        editingStopped,
        /** The account's page for making this store an API key, opened signed in. */
        apiKeysLink,
        /** The rows ticked in the first column, deleted together. */
        selection,
    };
}
