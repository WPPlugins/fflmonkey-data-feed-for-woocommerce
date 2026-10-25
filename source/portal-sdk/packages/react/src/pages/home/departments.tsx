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

import type { PreviousDepartment } from './departments-model';
import { DepartmentsView } from './departments-view';
import type { SalesDepartment } from './sales';
import { useDepartments } from './use-departments';

type DepartmentsProps = {
    rows: SalesDepartment[];
    previous: PreviousDepartment[] | null;
    period: string;
    total: number;
    currency: string;
};

/** The Sales by department panel: its state joined to its markup. */
export function Departments({ rows, previous, period, total, currency }: DepartmentsProps) {
    const departments = useDepartments(rows, previous, total, currency);

    return (
        <DepartmentsView
            summary={departments.summary}
            period={period}
            total={total}
            currency={currency}
            tip={departments.tip}
            onShow={departments.showDepartment}
            onHide={departments.hideTip}
        />
    );
}
