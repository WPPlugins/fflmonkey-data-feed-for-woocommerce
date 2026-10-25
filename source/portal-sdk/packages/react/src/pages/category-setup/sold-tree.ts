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

import type { CategoryMappingRow } from '../category-mappings/api';
import type { DepartmentsPayload } from '../restrictions/api';
import { isKindSold, offFrom, sellState } from '../restrictions/departments/departments-model';

/** A category the store sells, with how many products it holds. */
export type SoldCategory = { slug: string; name: string; count: number };

/** A kind of product the store sells, and the narrower categories under it that hold products. */
export type SoldKind = SoldCategory & { leaves: SoldCategory[] };

/** A department the store sells, and its kinds the store sells. */
export type SoldDepartment = SoldCategory & { kinds: SoldKind[] };

/**
 * What the store sells, as the department switches left it: the departments and kinds not turned off, each with products.
 *
 * @param departments The department switches' payload.
 * @param rows Our categories, for the narrower ones under each kind.
 * @returns The departments, in the switches' order.
 */
export function soldTree(departments: DepartmentsPayload, rows: readonly CategoryMappingRow[]): SoldDepartment[] {
    const off = offFrom(departments.excluded);
    const leavesOf = leavesByKind(rows);

    return departments.departments
        .filter(department => department.product_count > 0 && sellState(department, off) !== 'off')
        .map(department => ({
            slug: department.slug,
            name: department.name,
            count: department.product_count - soldCount(department.kinds.filter(kind => !isKindSold(department, kind, off))),
            kinds: department.kinds
                .filter(kind => kind.product_count > 0 && isKindSold(department, kind, off))
                .map(kind => ({ slug: kind.slug, name: kind.name, count: kind.product_count, leaves: leavesOf.get(kind.slug) ?? [] })),
        }));
}

/**
 * The products in a set of kinds.
 *
 * @param categories The kinds.
 * @returns Their counts added up.
 */
function soldCount(categories: ReadonlyArray<{ product_count: number }>): number {
    return categories.reduce((sum, category) => sum + category.product_count, 0);
}

/**
 * Our narrower categories that hold products, by the kind they sit under.
 *
 * @param rows Our categories.
 * @returns The kind's slug to its narrower categories.
 */
function leavesByKind(rows: readonly CategoryMappingRow[]): Map<string, SoldCategory[]> {
    const leaves = new Map<string, SoldCategory[]>();

    for (const row of rows) {
        if (row.depth !== 2 || row.parent === null || row.product_count === 0) continue;

        leaves.set(row.parent, [...(leaves.get(row.parent) ?? []), { slug: row.slug, name: row.name, count: row.product_count }]);
    }

    return leaves;
}

/**
 * How many categories FFL Monkey's tree makes for what the store sells, at each depth.
 *
 * @param sold What the store sells.
 * @returns The counts for one, two and three levels.
 */
export function oursCounts(sold: readonly SoldDepartment[]): [number, number, number] {
    const kinds = sold.reduce((sum, department) => sum + department.kinds.length, 0);
    const leaves = sold.reduce((sum, department) => sum + department.kinds.reduce((inner, kind) => inner + kind.leaves.length, 0), 0);

    return [sold.length, sold.length + kinds, sold.length + kinds + leaves];
}

/**
 * The products the store sells, every department added up.
 *
 * @param sold What the store sells.
 * @returns The total.
 */
export function soldTotal(sold: readonly SoldDepartment[]): number {
    return sold.reduce((sum, department) => sum + department.count, 0);
}

/**
 * The departments the store sells that have no place, so their products go to the store's default category: no place of their own, and not every kind placed.
 *
 * @param sold What the store sells.
 * @param placements Where each of our categories goes, by slug.
 * @returns The departments without one, in order.
 */
export function unplacedDepartments(sold: readonly SoldDepartment[], placements: Readonly<Record<string, string>>): SoldDepartment[] {
    return sold.filter(department => placements[department.slug] === undefined && (department.kinds.length === 0 || department.kinds.some(kind => placements[kind.slug] === undefined)));
}
