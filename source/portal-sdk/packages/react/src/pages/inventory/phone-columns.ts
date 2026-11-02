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

import type { ColDef } from 'ag-grid-community';

import type { MerchantInventoryItem } from './api';

/**
 * The grid's columns for a phone: the UPC first, where the new row's prompt is in view, and no image.
 *
 * @param columns The columns as a wider screen has them.
 * @returns The columns for a phone.
 */
export function phoneColumns(columns: ColDef<MerchantInventoryItem>[]): ColDef<MerchantInventoryItem>[] {
    const others = columns.filter(column => column.colId !== 'image' && column.field !== 'upc');

    return [...columns.filter(column => column.field === 'upc'), ...others];
}
