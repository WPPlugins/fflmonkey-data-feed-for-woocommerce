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

import type { CellClassRules, ColDef, GridApi, IRowNode } from 'ag-grid-community';
import { useMemo } from 'react';

import type { MerchantInventoryItem } from './api';
import { DeleteRowCell } from './delete-row-cell-view';
import { DiscardDraftCell } from './discard-draft-cell-view';
import { draftKeyOf, isBlankRow } from './draft-row-model';
import { moneyText } from './inventory-product-model';
import { enterMover } from './new-row-keys';
import { phoneColumns } from './phone-columns';
import { ProductImageCell, ProductNameCell } from './product-cells';
import { UpcCell } from './upc-cell-view';
import { useIsPhone } from './use-is-phone';
import { t } from '../../i18n/index';

/**
 * Whether the grid is drawing one of the new rows at the top.
 *
 * @param params Anything the grid passes with the row's node.
 * @returns True for a new row.
 */
function isNewRow(params: { node?: IRowNode | null }): boolean {
    return params.node?.rowPinned === 'top';
}

/** A new row's fields are drawn as boxes to type in. */
const FIELD_BOX: CellClassRules<MerchantInventoryItem> = { 'inv-field': isNewRow };

/** A stored row's UPC is its key: it cannot be edited, and says so with the cursor. */
const LOCKED_UPC: CellClassRules<MerchantInventoryItem> = { ...FIELD_BOX, 'inv-locked': params => !isNewRow(params) };

/** A number, right-aligned in the Product feed's typeface. */
const NUMBER_CELL = ['ag-right-aligned-cell', 'inv-num'];

/**
 * Whether a new row has its UPC yet.
 *
 * @param params Anything the grid passes with the row's node and data.
 * @returns True for a new row with a UPC.
 */
function hasUpc(params: { data?: MerchantInventoryItem }): boolean {
    return (params.data?.upc ?? '') !== '';
}

/**
 * A new row's stock still at the 0 it starts with, before a UPC: drawn blank, so the row reads as empty. A stock typed
 * before the UPC stays in view.
 *
 * @param params The cell.
 * @returns True to draw the cell blank.
 */
function isUntypedStock(params: { node?: IRowNode | null; data?: MerchantInventoryItem; value?: unknown }): boolean {
    return isNewRow(params) && !hasUpc(params) && Number(params.value ?? 0) === 0;
}

/**
 * The grid's columns, as the Product feed's table has them: the product's image and name, the UPC with its sync tag (typed
 * only in the new rows), the editable fields, where Enter in a new row moves on to the next field, and Delete per row, or
 * Discard in a new row. On a phone the UPC comes first, where the new row's prompt is in view.
 *
 * @param onDeleteRow What the Delete button does, given the row's UPC.
 * @param onDiscard What Discard does, given the new row's key.
 * @param toCleanRow What Enter in a row's last field does: up to the clean row.
 * @returns The column definitions, kept while their inputs are.
 */
export function useInventoryColumns(
    onDeleteRow: (upc: string) => Promise<void>,
    onDiscard: (key: number) => void,
    toCleanRow: (api: GridApi<MerchantInventoryItem>) => void,
): ColDef<MerchantInventoryItem>[] {
    const isPhone = useIsPhone();

    return useMemo<ColDef<MerchantInventoryItem>[]>(() => {
        const moveOnEnter = enterMover(toCleanRow);

        const columns: ColDef<MerchantInventoryItem>[] = [
            { colId: 'image', headerName: t('Image'), width: 60, sortable: false, cellRenderer: ProductImageCell, cellClass: 'inv-image-cell' },
            { colId: 'name', headerName: t('Name'), flex: 2, minWidth: 200, sortable: false, cellRenderer: ProductNameCell, cellClass: 'inv-name-cell' },
            {
                field: 'upc',
                headerName: 'UPC',
                editable: isNewRow,
                width: 215,
                cellRenderer: UpcCell,
                cellClass: 'inv-upc-cell',
                cellClassRules: LOCKED_UPC,
                suppressKeyboardEvent: moveOnEnter,
            },
            { field: 'sku', headerName: 'SKU', editable: true, width: 120, cellClassRules: FIELD_BOX, suppressKeyboardEvent: moveOnEnter },
            {
                field: 'stock',
                headerName: t('Stock'),
                editable: true,
                type: 'numericColumn',
                width: 80,
                valueFormatter: params => (isUntypedStock(params) ? '' : String(params.value ?? '')),
                cellClass: NUMBER_CELL,
                cellClassRules: FIELD_BOX,
                suppressKeyboardEvent: moveOnEnter,
            },
            {
                field: 'price',
                headerName: t('Price'),
                editable: true,
                type: 'numericColumn',
                width: 120,
                valueFormatter: params => (isNewRow(params) && hasUpc(params) && !params.value ? t('Add a price') : moneyText(params.value)),
                cellClass: [...NUMBER_CELL, 'inv-price'],
                cellClassRules: { ...FIELD_BOX, 'inv-draft-hint': params => isNewRow(params) && !params.value },
                suppressKeyboardEvent: moveOnEnter,
            },
            {
                field: 'cost_price',
                headerName: t('Cost'),
                editable: true,
                type: 'numericColumn',
                width: 120,
                valueFormatter: params => moneyText(params.value),
                cellClass: [...NUMBER_CELL, 'inv-cost'],
                cellClassRules: FIELD_BOX,
                suppressKeyboardEvent: moveOnEnter,
            },
            { field: 'notes', headerName: t('Notes'), editable: true, flex: 1, minWidth: 140, cellClassRules: FIELD_BOX, suppressKeyboardEvent: moveOnEnter },
            {
                headerName: '',
                width: 80,
                cellRendererSelector: params => (isNewRow(params)
                    ? { component: DiscardDraftCell, params: { isBlank: isBlankRow(params.data), onDiscard: () => onDiscard(draftKeyOf(params.data) ?? 0) } }
                    : { component: DeleteRowCell, params: { onDeleteRow } }),
            },
        ];

        return isPhone ? phoneColumns(columns) : columns;
    }, [isPhone, onDeleteRow, onDiscard, toCleanRow]);
}
