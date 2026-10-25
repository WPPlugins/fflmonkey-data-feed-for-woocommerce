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

import type { FocusEvent, PointerEvent } from 'react';

import { DATA } from './chart-palette';
import { money, type SalesDepartment } from './sales';
import type { TipRow } from './tooltip';

/** A department's sales in the previous month. */
export type PreviousDepartment = { name: string; sales: number };

/** One line of the table: the department, its margin and its change on the previous month. */
export type DepartmentRow = {
    department: SalesDepartment;
    /** A whole percentage, or null when its products carried no cost. */
    margin: number | null;
    /** A whole percentage against the previous month, or null without a figure to compare with. */
    change: number | null;
};

/** The department that keeps the most per sale, when it beats the average. */
export type MarginInsight = { name: string; margin: number | null; average: number };

/** What the Sales by department panel renders. */
export type DepartmentsSummary = {
    rows: DepartmentRow[];
    /** The largest sales figure, the full width of the bar; never below 1. */
    largestSales: number;
    insight: MarginInsight | null;
};

/**
 * A department's margin over the sales that carry a cost.
 *
 * @param department The department.
 * @returns A whole percentage, or null when no cost is on file.
 */
export function departmentMargin(department: SalesDepartment): number | null {
    return department.cost === null || department.cost_sales <= 0
        ? null
        : Math.round(((department.cost_sales - department.cost) / department.cost_sales) * 100);
}

/**
 * The panel's rows, bar scale and insight.
 *
 * @param departments This month's departments.
 * @param previous The previous month's departments, or null when there is no previous month.
 * @param total The month's total sales.
 * @returns The summary the panel renders.
 */
export function summariseDepartments(
    departments: SalesDepartment[],
    previous: PreviousDepartment[] | null,
    total: number,
): DepartmentsSummary {
    const previousSales = new Map((previous ?? []).map(department => [department.name, department.sales]));
    const withMargin = departments.filter(department => departmentMargin(department) !== null);

    return {
        rows: departments.map(department => ({
            department,
            margin: departmentMargin(department),
            change: salesChange(department, previous, previousSales),
        })),
        largestSales: Math.max(1, ...departments.map(department => department.sales)),
        insight: marginInsight(withMargin, total, averageMargin(withMargin)),
    };
}

/**
 * Where the readout sits for a row: at the pointer, or a little inside a focused row.
 *
 * @param event The pointer or focus event on the row.
 * @returns Viewport coordinates.
 */
export function departmentTipPoint(event: PointerEvent | FocusEvent): { x: number; y: number } {
    if ('clientX' in event && event.type !== 'focus') return { x: event.clientX, y: event.clientY };

    const box = (event.target as Element).getBoundingClientRect();

    return { x: box.left + 40, y: box.top };
}

/**
 * The readout's lines for a row: its share of sales, and what it kept as margin when known.
 *
 * @param row The row.
 * @param total The month's total sales.
 * @param currency The store's currency code.
 * @returns The tooltip rows.
 */
export function departmentTipRows(row: DepartmentRow, total: number, currency: string): TipRow[] {
    const { department, margin } = row;

    return [
        {
            color: DATA,
            name: `sales, ${Math.round((department.sales / Math.max(1, total)) * 100)}% of total`,
            value: money(department.sales, false, currency),
        },
        ...(margin !== null
            ? [{ color: '#86b6ef', name: `kept as margin, ${margin}%`, value: money(department.sales * (margin / 100), false, currency) }]
            : []),
    ];
}

function salesChange(
    department: SalesDepartment,
    previous: PreviousDepartment[] | null,
    previousSales: Map<string, number>,
): number | null {
    const before = previousSales.get(department.name);

    return previous && before !== undefined && before > 0 ? Math.round(((department.sales - before) / before) * 100) : null;
}

function averageMargin(withMargin: SalesDepartment[]): number | null {
    const knownSales = withMargin.reduce((sum, department) => sum + department.cost_sales, 0);

    return knownSales > 0
        ? Math.round((withMargin.reduce((sum, department) => sum + (department.cost_sales - (department.cost ?? 0)), 0) / knownSales) * 100)
        : null;
}

function marginInsight(withMargin: SalesDepartment[], total: number, average: number | null): MarginInsight | null {
    const best = withMargin
        .filter(department => department.sales >= total * 0.03)
        .sort((left, right) => (departmentMargin(right) ?? 0) - (departmentMargin(left) ?? 0))[0];

    if (!best || average === null || (departmentMargin(best) ?? 0) <= average) return null;

    return { name: best.name, margin: departmentMargin(best), average };
}
