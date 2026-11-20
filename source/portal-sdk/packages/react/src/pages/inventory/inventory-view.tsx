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

import type { CellEditRequestEvent, CellEditingStoppedEvent, ColDef } from 'ag-grid-community';
import type { Ref } from 'react';

import type { AccountSignInLink } from '../settings/use-account-sign-in-link';
import type { InventoryPayload, MerchantInventoryItem } from './api';
import { CsvResultModalView } from './csv-result-modal-view';
import { EmptyInventoryView } from './empty-inventory-view';
import { FastBoundDialog } from './fastbound-dialog';
import { FastBoundStatus } from './fastbound-status';
import { InventoryGridView } from './inventory-grid-view';
import { InventoryHeaderView } from './inventory-header-view';
import { inventoryCount } from './inventory-model';
import type { TypedUpcs } from './typed-upc';
import type { CsvExport } from './use-csv-export';
import type { CsvImport } from './use-csv-import';
import type { FastBoundState } from './use-fast-bound';
import type { FastBoundOpener } from './use-fast-bound-opener';
import type { DraftRows } from './use-draft-rows';
import type { RowSelection } from './use-row-selection';

type InventoryViewProps = {
    data: InventoryPayload;
    /** The stored rows as the grid draws them, the ones added on this page first. */
    rows: MerchantInventoryItem[];
    /** The page's box, where the grid's sheet attaches before the grid starts. */
    pageBox: Ref<HTMLDivElement>;
    gridBox: Ref<HTMLDivElement>;
    columns: ColDef<MerchantInventoryItem>[];
    /** The words the grid draws itself, in the screens' language. */
    localeText: Record<string, string>;
    fastBound: FastBoundState;
    fastBoundDialog: FastBoundOpener;
    isFastBoundOfferable: boolean;
    managedFastBoundRows: number | null;
    csvImport: CsvImport;
    csvExport: CsvExport;
    newRows: DraftRows;
    /** The FFL Monkey account's page for making this store an API key, opened signed in. */
    apiKeysLink: AccountSignInLink;
    /** The UPC being typed in each new row, before it is entered. */
    typedUpcs: TypedUpcs;
    onCellChange: (event: CellEditRequestEvent<MerchantInventoryItem>) => void | Promise<void>;
    onEditingStopped: (event: CellEditingStoppedEvent<MerchantInventoryItem>) => void;
    /** The rows ticked in the first column. */
    selection: RowSelection;
};

/**
 * The page when the inventory could not be loaded.
 *
 * @param props What the load said.
 * @returns The failure notice.
 */
export function InventoryFailedView({ message }: { message: string }) {
    return (
        <div className="content-wrapper">
            <div className="notice notice-error">
                <p>{message}</p>
            </div>
        </div>
    );
}

/**
 * The loaded page: the header, the empty state or the grid with its new row, and the dialogs.
 *
 * @param props The inventory, the grid's box and columns, FastBound, the CSV transfers, the new row, the account's API keys link, the UPCs being typed, the cell save and end of an edit, and the ticked rows.
 * @returns The page.
 */
export function InventoryView({
    data,
    rows,
    pageBox,
    gridBox,
    columns,
    localeText,
    fastBound,
    fastBoundDialog,
    isFastBoundOfferable,
    managedFastBoundRows,
    csvImport,
    csvExport,
    newRows,
    apiKeysLink,
    typedUpcs,
    onCellChange,
    onEditingStopped,
    selection,
}: InventoryViewProps) {
    return (
        <div className="content-wrapper" ref={pageBox}>
            <InventoryHeaderView
                fileInputRef={csvImport.fileInputRef}
                isImporting={csvImport.isImporting}
                isExporting={csvExport.isExporting}
                fastBound={fastBound}
                fastBoundButtonRef={fastBoundDialog.buttonRef}
                onCsvSelected={csvImport.onFileSelected}
                onPickCsv={csvImport.pick}
                onExportCsv={csvExport.exportCsv}
                onOpenFastBound={fastBoundDialog.openConnection}
                selectedCount={selection.count}
                isDeletingSelected={selection.isDeleting}
                onDeleteSelected={() => void selection.deleteSelected()}
            />

            {data.meta.total === 0 && !newRows.isStarted ? (
                <>
                    <div style={{ marginTop: 16 }}>
                        <FastBoundStatus
                            fastBound={fastBound}
                            onManage={fastBoundDialog.openConnection}
                            onUpdateCredentials={fastBoundDialog.openCredentials}
                        />
                    </div>
                    <EmptyInventoryView
                        isImporting={csvImport.isImporting}
                        apiKeysLink={apiKeysLink}
                        onAdd={newRows.start}
                        onImport={csvImport.pick}
                        onConnectFastBound={isFastBoundOfferable ? fastBoundDialog.openConnection : undefined}
                    />
                </>
            ) : (
                <>
                    <FastBoundStatus
                        fastBound={fastBound}
                        onManage={fastBoundDialog.openConnection}
                        onUpdateCredentials={fastBoundDialog.openCredentials}
                    />

                    <InventoryGridView
                        gridBox={gridBox}
                        rows={rows}
                        newRows={newRows.rows}
                        isNewRowFocused={newRows.isStarted}
                        columns={columns}
                        localeText={localeText}
                        typedUpcs={typedUpcs}
                        onCellChange={onCellChange}
                        onEditingStopped={onEditingStopped}
                        onCellKeyDown={newRows.keyDown}
                        onPinnedRowsChanged={newRows.pinnedRowsChanged}
                        onSelectionChanged={selection.selectionChanged}
                    />
                    <p className="inv-count">{inventoryCount(data.meta.total, data.items.length)}</p>
                </>
            )}

            {fastBoundDialog.face && (
                <FastBoundDialog
                    fastBound={fastBound}
                    start={fastBoundDialog.face}
                    managedItems={managedFastBoundRows}
                    onClose={fastBoundDialog.close}
                />
            )}

            {csvImport.result && (
                <CsvResultModalView outcome={csvImport.result} failedRows={csvImport.failedRows} onClose={csvImport.dismissResult} />
            )}
        </div>
    );
}
