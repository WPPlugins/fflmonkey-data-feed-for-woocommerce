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
import { subKindsOf } from './departments-model';
import { t } from '../../../i18n/index';

/** How many rows a section of the sheet shows before "Show more". */
export const SHOWN_AT_FIRST = 6;

/** One section of a department's side sheet: its kinds, or one kind's sub-kinds. */
export type SheetSection = {
    key: string;
    title: string;
    /** The kind whose sub-kinds the section lists; null for the department's own kinds. */
    kind: DepartmentKind | null;
    rows: DepartmentKind[];
    /** Rows held back behind "Show more". */
    hiddenCount: number;
};

/**
 * Whether a name holds the search, ignoring case.
 *
 * @param name The kind's or sub-kind's name.
 * @param query What the merchant typed.
 * @returns True when the query is empty or found in the name.
 */
export function isMatch(name: string, query: string): boolean {
    return name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
}

/**
 * The sheet's sections: the department's kinds, then each kind that has sub-kinds, filtered by the search and cut short
 * until the merchant asks for the rest; a search shows every match.
 *
 * @param department The department the sheet is open on.
 * @param query What the merchant typed in the search.
 * @param expanded The sections the merchant asked to see whole.
 * @returns The sections with something to show.
 */
export function sheetSections(department: Department, query: string, expanded: ReadonlySet<string>): SheetSection[] {
    const isSearching = query.trim() !== '';
    const kinds = department.kinds.filter(kind => isMatch(kind.name, query) || subKindsOf(kind).some(subKind => isMatch(subKind.name, query)));
    const subKindSections = department.kinds
        .filter(kind => subKindsOf(kind).length > 0)
        .map(kind => ({
            key: `kind-${kind.id}`,
            title: kind.name,
            kind,
            rows: subKindsOf(kind).filter(subKind => isMatch(kind.name, query) || isMatch(subKind.name, query)),
        }));

    return [{ key: 'kinds', title: t('Kinds'), kind: null, rows: kinds }, ...subKindSections]
        .filter(section => section.rows.length > 0)
        .map(section => cutShort(section, isSearching || expanded.has(section.key)));
}

/**
 * A section with its rows past the first few held back.
 *
 * @param section The section with every row.
 * @param isWhole True to show every row.
 * @returns The section as the sheet draws it.
 */
function cutShort(section: Omit<SheetSection, 'hiddenCount'>, isWhole: boolean): SheetSection {
    if (isWhole || section.rows.length <= SHOWN_AT_FIRST) return { ...section, hiddenCount: 0 };

    return { ...section, rows: section.rows.slice(0, SHOWN_AT_FIRST), hiddenCount: section.rows.length - SHOWN_AT_FIRST };
}
