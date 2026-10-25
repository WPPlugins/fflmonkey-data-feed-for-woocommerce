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

/** How many emoji a row of the picker holds. */
export const PICKER_COLUMNS = 8;

/** The keys that move the picker's highlight. */
export type GridKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';

/** Where an emoji sits: its section, row and column. */
type Cell = { section: number; row: number; column: number };

/**
 * Whether a key moves the picker's highlight.
 *
 * @param key The key's name.
 * @returns True for the arrows, Home and End.
 */
export function isGridKey(key: string): key is GridKey {
    return ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key);
}

/**
 * The emoji a key moves the highlight to, row by row as the sections draw them: each section starts a new row.
 *
 * @param sectionSizes How many emoji each section holds, in order.
 * @param index The highlighted emoji, counted across every section.
 * @param key The key pressed.
 * @param columns How many emoji a row holds.
 * @returns The emoji highlighted next, kept within the list.
 */
export function moveInGrid(sectionSizes: readonly number[], index: number, key: GridKey, columns: number = PICKER_COLUMNS): number {
    const total = sectionSizes.reduce((sum, size) => sum + size, 0);
    if (total === 0) return 0;
    if (key === 'Home') return 0;
    if (key === 'End') return total - 1;
    if (key === 'ArrowLeft') return Math.max(index - 1, 0);
    if (key === 'ArrowRight') return Math.min(index + 1, total - 1);

    const cell = cellOf(sectionSizes, index, columns);
    const target = key === 'ArrowDown' ? rowBelow(sectionSizes, cell, columns) : rowAbove(sectionSizes, cell, columns);

    return target === null ? index : indexOf(sectionSizes, target, columns);
}

/**
 * Where the emoji at an index sits.
 *
 * @param sectionSizes How many emoji each section holds.
 * @param index The emoji, counted across every section.
 * @param columns How many emoji a row holds.
 * @returns Its section, row and column.
 */
function cellOf(sectionSizes: readonly number[], index: number, columns: number): Cell {
    let remaining = index;

    for (let section = 0; section < sectionSizes.length; section += 1) {
        if (remaining < sectionSizes[section]) return { section, row: Math.floor(remaining / columns), column: remaining % columns };
        remaining -= sectionSizes[section];
    }

    return { section: 0, row: 0, column: 0 };
}

/**
 * The same column one row down, into the next section when this one ends, on its last emoji when the row is short.
 *
 * @param sectionSizes How many emoji each section holds.
 * @param cell Where the highlight is.
 * @param columns How many emoji a row holds.
 * @returns The cell below, or null on the last row.
 */
function rowBelow(sectionSizes: readonly number[], cell: Cell, columns: number): Cell | null {
    const rows = Math.ceil(sectionSizes[cell.section] / columns);
    if (cell.row + 1 < rows) return clampCell(sectionSizes, { ...cell, row: cell.row + 1 }, columns);

    const next = sectionSizes.findIndex((size, section) => section > cell.section && size > 0);

    return next === -1 ? null : clampCell(sectionSizes, { section: next, row: 0, column: cell.column }, columns);
}

/**
 * The same column one row up, into the previous section's last row when this is its first.
 *
 * @param sectionSizes How many emoji each section holds.
 * @param cell Where the highlight is.
 * @param columns How many emoji a row holds.
 * @returns The cell above, or null on the first row.
 */
function rowAbove(sectionSizes: readonly number[], cell: Cell, columns: number): Cell | null {
    if (cell.row > 0) return { ...cell, row: cell.row - 1 };

    for (let section = cell.section - 1; section >= 0; section -= 1) {
        if (sectionSizes[section] > 0) {
            return clampCell(sectionSizes, { section, row: Math.ceil(sectionSizes[section] / columns) - 1, column: cell.column }, columns);
        }
    }

    return null;
}

/**
 * A cell moved onto the last emoji of its row when the row is shorter than its column.
 *
 * @param sectionSizes How many emoji each section holds.
 * @param cell The cell.
 * @param columns How many emoji a row holds.
 * @returns A cell that holds an emoji.
 */
function clampCell(sectionSizes: readonly number[], cell: Cell, columns: number): Cell {
    const inSection = Math.min(cell.row * columns + cell.column, sectionSizes[cell.section] - 1);

    return { section: cell.section, row: Math.floor(inSection / columns), column: inSection % columns };
}

/**
 * The index of the emoji in a cell, counted across every section.
 *
 * @param sectionSizes How many emoji each section holds.
 * @param cell The cell.
 * @param columns How many emoji a row holds.
 * @returns The index.
 */
function indexOf(sectionSizes: readonly number[], cell: Cell, columns: number): number {
    const before = sectionSizes.slice(0, cell.section).reduce((sum, size) => sum + size, 0);

    return before + cell.row * columns + cell.column;
}
