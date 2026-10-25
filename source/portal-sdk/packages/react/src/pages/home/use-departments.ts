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

import { useState, type FocusEvent, type PointerEvent } from 'react';

import {
    departmentTipPoint,
    departmentTipRows,
    summariseDepartments,
    type DepartmentRow,
    type PreviousDepartment,
} from './departments-model';
import type { SalesDepartment } from './sales';
import type { Tip } from './tooltip';

/**
 * The Sales by department panel's state: its summary and the readout over the row under the pointer.
 *
 * @param rows This month's departments.
 * @param previous The previous month's departments, or null.
 * @param total The month's total sales.
 * @param currency The store's currency code.
 * @returns The summary, the open readout, and the handlers that show and hide it.
 */
export function useDepartments(rows: SalesDepartment[], previous: PreviousDepartment[] | null, total: number, currency: string) {
    const [tip, setTip] = useState<Tip>(null);
    const summary = summariseDepartments(rows, previous, total);

    const showDepartment = (row: DepartmentRow, event: PointerEvent | FocusEvent) => {
        setTip({
            ...departmentTipPoint(event),
            title: row.department.name,
            rows: departmentTipRows(row, total, currency),
            foot: `${row.department.orders.toLocaleString()} ${row.department.orders === 1 ? 'order' : 'orders'}`,
        });
    };

    return { tip, summary, showDepartment, hideTip: () => setTip(null) };
}
