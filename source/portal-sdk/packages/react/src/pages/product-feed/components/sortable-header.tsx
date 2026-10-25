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

import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { t } from '../../../i18n/index';
import type { SortColumn, SortDirection } from '../api';

type SortableHeaderProps = {
    column: SortColumn;
    label: string;
    /** The column currently ordering the table, and which way. */
    active: SortColumn;
    direction: SortDirection;
    onSort: (column: SortColumn) => void;
    width?: number;
    align?: 'left' | 'right' | 'center';
    /** Native tooltip, for a heading whose label is abbreviated. */
    title?: string;
};

/**
 * One sortable column heading: a real button inside the `<th>`, `aria-sort` on the `<th>`, and an indicator
 * on every sortable heading, muted when it is not the one sorted.
 *
 * @param props The column, its label, the active sort, the sort callback, and the heading's width, alignment and tooltip.
 * @returns The heading's markup.
 */
export function SortableHeader({
    column,
    label,
    active,
    direction,
    onSort,
    width,
    align = 'left',
    title,
}: SortableHeaderProps) {
    const isActive = column === active;

    return (
        <th
            style={{ width, textAlign: align }}
            title={title}
            aria-sort={isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
        >
            <button
                type="button"
                className={'pf-sort' + (isActive ? ' is-active' : '')}
                onClick={() => onSort(column)}
                aria-label={sortButtonLabel(label, isActive, direction)}
            >
                <span>{label}</span>
                {isActive ? (
                    direction === 'asc' ? (
                        <ArrowUp size={11} aria-hidden="true" />
                    ) : (
                        <ArrowDown size={11} aria-hidden="true" />
                    )
                ) : (
                    <ChevronsUpDown size={11} aria-hidden="true" className="pf-sort-idle" />
                )}
            </button>
        </th>
    );
}

/**
 * The sort button's accessible name: the column, and which way it is sorted when it is the active one.
 *
 * @param label The column's label.
 * @param isActive Whether the table is sorted by this column.
 * @param direction The direction the table is sorted in.
 * @returns The name.
 */
function sortButtonLabel(label: string, isActive: boolean, direction: SortDirection): string {
    if (!isActive) return t('Sort by {label}', { label });
    if (direction === 'asc') return t('Sort by {label}, currently ascending', { label });

    return t('Sort by {label}, currently descending', { label });
}
