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

import type { Department, DepartmentKind } from '../api';
import { productCount } from '../exclusion-words';
import { t, tn } from '../../../i18n/index';

/** Whether a department is sold: all of it, none of it, or some of its kinds. */
export type SellState = 'on' | 'off' | 'mixed';

/** The categories the store does not sell, by id: whole departments, and single kinds of the others. */
export type Off = ReadonlySet<number>;

/**
 * The switches as saved: a department turned off as a whole stands for its kinds too.
 *
 * @param excluded The category ids the server holds.
 * @returns The set the switches read.
 */
export function offFrom(excluded: readonly number[]): Off {
    return new Set(excluded);
}

/**
 * A kind's sub-kinds.
 *
 * @param kind The kind.
 * @returns Its sub-kinds, none when it has none or the backend sent none.
 */
export function subKindsOf(kind: DepartmentKind): readonly DepartmentKind[] {
    return kind.kinds ?? [];
}

/**
 * Whether a department is sold, from its own switch, its kinds' and theirs.
 *
 * @param department The department.
 * @param off What is turned off.
 * @returns on, off or mixed.
 */
export function sellState(department: Department, off: Off): SellState {
    if (off.has(department.id)) return 'off';

    return department.kinds.some(kind => kindState(department, kind, off) !== 'on') ? 'mixed' : 'on';
}

/**
 * Whether one kind is sold: all of it, none of it, or some of its sub-kinds.
 *
 * @param department The kind's department.
 * @param kind The kind.
 * @param off What is turned off.
 * @returns on, off or mixed.
 */
export function kindState(department: Department, kind: DepartmentKind, off: Off): SellState {
    if (off.has(department.id) || off.has(kind.id)) return 'off';

    return subKindsOf(kind).some(subKind => off.has(subKind.id)) ? 'mixed' : 'on';
}

/**
 * Whether one kind is sold, at least in part.
 *
 * @param department The kind's department.
 * @param kind The kind.
 * @param off What is turned off.
 * @returns True unless the kind, or its whole department, is off.
 */
export function isKindSold(department: Department, kind: DepartmentKind, off: Off): boolean {
    return !off.has(department.id) && !off.has(kind.id);
}

/**
 * Whether one sub-kind is sold.
 *
 * @param department The department.
 * @param kind The sub-kind's kind.
 * @param subKind The sub-kind.
 * @param off What is turned off.
 * @returns True unless the sub-kind, its kind or its whole department is off.
 */
export function isSubKindSold(department: Department, kind: DepartmentKind, subKind: DepartmentKind, off: Off): boolean {
    return kindState(department, kind, off) !== 'off' && !off.has(subKind.id);
}

/**
 * Turns a whole department on or off, its kinds and sub-kinds with it.
 *
 * @param off What is turned off now.
 * @param department The department.
 * @param isOn True to sell it.
 * @returns The new set.
 */
export function withDepartment(off: Off, department: Department, isOn: boolean): Off {
    const next = new Set(off);
    next.delete(department.id);
    department.kinds.forEach(kind => {
        next.delete(kind.id);
        subKindsOf(kind).forEach(subKind => next.delete(subKind.id));
    });
    if (!isOn) next.add(department.id);

    return next;
}

/**
 * Turns one kind on or off, its sub-kinds with it. Turning a kind on inside a department that is off keeps its other
 * kinds off; turning the last kind off turns the department off as a whole.
 *
 * @param off What is turned off now.
 * @param department The kind's department.
 * @param kind The kind.
 * @param isOn True to sell it.
 * @returns The new set.
 */
export function withKind(off: Off, department: Department, kind: DepartmentKind, isOn: boolean): Off {
    const next = withDepartmentSplit(off, department);
    subKindsOf(kind).forEach(subKind => next.delete(subKind.id));
    if (isOn) next.delete(kind.id);
    else next.add(kind.id);

    return withEmptyDepartmentOff(next, department);
}

/**
 * Turns one sub-kind on or off. Turning one on inside a kind or department that is off keeps the rest of it off;
 * turning a kind's last sub-kind off turns the kind off as a whole, and so on up.
 *
 * @param off What is turned off now.
 * @param department The department.
 * @param kind The sub-kind's kind.
 * @param subKind The sub-kind.
 * @param isOn True to sell it.
 * @returns The new set.
 */
export function withSubKind(off: Off, department: Department, kind: DepartmentKind, subKind: DepartmentKind, isOn: boolean): Off {
    const next = withDepartmentSplit(off, department);
    const subKinds = subKindsOf(kind);

    if (next.has(kind.id)) {
        next.delete(kind.id);
        subKinds.forEach(other => next.add(other.id));
    }
    if (isOn) next.delete(subKind.id);
    else next.add(subKind.id);

    if (subKinds.every(other => next.has(other.id))) {
        subKinds.forEach(other => next.delete(other.id));
        next.add(kind.id);
    }

    return withEmptyDepartmentOff(next, department);
}

/**
 * A department that is off, written as each of its kinds off instead, so one of them can be turned back on.
 *
 * @param off What is turned off now.
 * @param department The department.
 * @returns A new set the caller may change.
 */
function withDepartmentSplit(off: Off, department: Department): Set<number> {
    const next = new Set(off);

    if (next.has(department.id)) {
        next.delete(department.id);
        department.kinds.forEach(kind => next.add(kind.id));
    }

    return next;
}

/**
 * The department off as a whole once every one of its kinds is off.
 *
 * @param next What is turned off.
 * @param department The department.
 * @returns The set, the department folded up when nothing of it is sold.
 */
function withEmptyDepartmentOff(next: Off, department: Department): Off {
    return department.kinds.every(kind => next.has(kind.id)) ? withDepartment(next, department, false) : next;
}

/**
 * Everything on, or every department off.
 *
 * @param departments Every department.
 * @param isOn True to sell everything.
 * @returns The new set.
 */
export function withAll(departments: readonly Department[], isOn: boolean): Off {
    return isOn ? new Set() : new Set(departments.map(department => department.id));
}

/**
 * The ids to save, in a stable order.
 *
 * @param off What is turned off.
 * @returns The category ids.
 */
export function excludedIds(off: Off): number[] {
    return [...off].sort((first, second) => first - second);
}

/**
 * Whether two sets hold the same ids.
 *
 * @param first One set.
 * @param second The other.
 * @returns True when they match.
 */
export function isSameOff(first: Off, second: Off): boolean {
    return first.size === second.size && [...first].every(id => second.has(id));
}

/**
 * How many of a department's products the store sells.
 *
 * @param department The department.
 * @param off What is turned off.
 * @returns The products still sold.
 */
export function soldCount(department: Department, off: Off): number {
    if (off.has(department.id)) return 0;

    return department.kinds.reduce((count, kind) => count - unsoldCount(kind, off), department.product_count);
}

/**
 * How many of a kind's products the store does not sell: all of them, or those of its sub-kinds that are off.
 *
 * @param kind The kind.
 * @param off What is turned off.
 * @returns The products not sold.
 */
function unsoldCount(kind: DepartmentKind, off: Off): number {
    if (off.has(kind.id)) return kind.product_count;

    return subKindsOf(kind).reduce((count, subKind) => (off.has(subKind.id) ? count + subKind.product_count : count), 0);
}

/**
 * The line under a department's name: its products, "Not sold", or how many of them are sold.
 *
 * @param department The department.
 * @param off What is turned off.
 * @returns The words.
 */
export function departmentWords(department: Department, off: Off): string {
    const state = sellState(department, off);
    if (state === 'off') return t('Not sold');
    if (state === 'on') return productCount(department.product_count);

    return tn('{sold} of {count} product', '{sold} of {count} products', department.product_count, {
        sold: soldCount(department, off).toLocaleString('en-US'),
        count: department.product_count.toLocaleString('en-US'),
    });
}
