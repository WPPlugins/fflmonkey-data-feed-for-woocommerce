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

import {
    AllCommunityModule,
    ModuleRegistry,
    type CellEditRequestEvent,
    type CellEditingStoppedEvent,
    type CellKeyDownEvent,
    type ColDef,
    type PinnedRowDataChangedEvent,
    type RowSelectionOptions,
    type SelectionChangedEvent,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import type { Ref } from 'react';

import type { MerchantInventoryItem } from './api';
import { draftKeyOf } from './draft-row-model';
import type { TypedUpcs } from './typed-upc';
import { TypedUpcsContext } from './use-typed-upcs';

ModuleRegistry.registerModules([AllCommunityModule]);

/** Row and header heights, as the Product feed's compact table draws them. */
const ROW_HEIGHT = 45;
const HEADER_HEIGHT = 30;

/** A tick box first on every stored row and in the header; Shift and a click ticks the rows between. The new rows have none. */
const ROW_SELECTION: RowSelectionOptions<MerchantInventoryItem> = {
    mode: 'multiRow',
    checkboxes: true,
    headerCheckbox: true,
    enableClickSelection: false,
};

type InventoryGridViewProps = {
    gridBox: Ref<HTMLDivElement>;
    rows: MerchantInventoryItem[];
    /** The rows being typed, drawn above the stored rows; the last one is clean. */
    newRows: MerchantInventoryItem[];
    /** Start typing in the first new row's UPC as the grid opens. */
    isNewRowFocused: boolean;
    columns: ColDef<MerchantInventoryItem>[];
    /** The words the grid draws itself, in the screens' language. */
    localeText: Record<string, string>;
    /** The UPC being typed in each new row, which its Image and Name columns look up. */
    typedUpcs: TypedUpcs;
    onCellChange: (event: CellEditRequestEvent<MerchantInventoryItem>) => void;
    /** A cell stopped editing, which is how a new row learns the merchant left it. */
    onEditingStopped: (event: CellEditingStoppedEvent<MerchantInventoryItem>) => void;
    /** A key pressed in a cell, which is how the clean row learns it is being typed in. */
    onCellKeyDown: (event: CellKeyDownEvent<MerchantInventoryItem>) => void;
    /** The new rows were drawn again. */
    onPinnedRowsChanged: (event: PinnedRowDataChangedEvent<MerchantInventoryItem>) => void;
    /** The ticked rows changed. */
    onSelectionChanged: (event: SelectionChangedEvent<MerchantInventoryItem>) => void;
};

/**
 * The table: ag-grid in its box, as tall as its rows, with the file-based theme the page's sheet styles to look like the
 * Product feed's table, and the new rows pinned above the stored ones. Edits come back as requests; the loaded rows are
 * read-only.
 *
 * @param props The box's ref, the rows, the new rows and whether to start in them, the columns, the UPCs being typed, the cell save, the end of an edit, a key press, a redraw of the new rows and a change of the ticked rows.
 * @returns The grid.
 */
export function InventoryGridView({
    gridBox,
    rows,
    newRows,
    isNewRowFocused,
    columns,
    localeText,
    typedUpcs,
    onCellChange,
    onEditingStopped,
    onCellKeyDown,
    onPinnedRowsChanged,
    onSelectionChanged,
}: InventoryGridViewProps) {
    return (
        <TypedUpcsContext.Provider value={typedUpcs}>
            <div ref={gridBox} className="ag-theme-quartz inv-grid">
                <AgGridReact<MerchantInventoryItem>
                    theme="legacy"
                    localeText={localeText}
                    rowData={rows}
                    pinnedTopRowData={newRows}
                    columnDefs={columns}
                    rowHeight={ROW_HEIGHT}
                    headerHeight={HEADER_HEIGHT}
                    domLayout="autoHeight"
                    getRowId={params => (params.rowPinned ? `new-row-${draftKeyOf(params.data) ?? 0}` : params.data.upc)}
                    onGridReady={event => {
                        if (isNewRowFocused) event.api.startEditingCell({ rowIndex: 0, colKey: 'upc', rowPinned: 'top' });
                    }}
                    readOnlyEdit
                    onCellEditRequest={onCellChange}
                    onCellEditingStopped={onEditingStopped}
                    onCellKeyDown={onCellKeyDown}
                    onPinnedRowDataChanged={onPinnedRowsChanged}
                    rowSelection={ROW_SELECTION}
                    onSelectionChanged={onSelectionChanged}
                    singleClickEdit
                    stopEditingWhenCellsLoseFocus
                    suppressNoRowsOverlay
                    animateRows={false}
                />
            </div>
        </TypedUpcsContext.Provider>
    );
}
