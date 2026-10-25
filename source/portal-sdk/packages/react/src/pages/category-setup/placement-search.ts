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

import type { SoldDepartment } from './sold-tree';

/** The rows a search leaves, and the departments it opens to show a matching kind. */
export type SoldSearch = { rows: SoldDepartment[]; opened: string[] };

/**
 * The departments and kinds whose names hold the search, ignoring case. A department whose name matches keeps all its
 * kinds; one that matches only through its kinds keeps those kinds and is opened to show them.
 *
 * @param sold What the store sells.
 * @param query The search as typed.
 * @returns The rows to show, and the departments to open.
 */
export function searchSold(sold: readonly SoldDepartment[], query: string): SoldSearch {
    const needle = query.trim().toLowerCase();

    if (needle === '') return { rows: [...sold], opened: [] };

    const rows: SoldDepartment[] = [];
    const opened: string[] = [];

    for (const department of sold) {
        if (department.name.toLowerCase().includes(needle)) {
            rows.push(department);
            continue;
        }

        const kinds = department.kinds.filter(kind => kind.name.toLowerCase().includes(needle));

        if (kinds.length === 0) continue;

        rows.push({ ...department, kinds });
        opened.push(department.slug);
    }

    return { rows, opened };
}
