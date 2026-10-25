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

import { unarmourCell } from './csv-armour';

/**
 * Whether the first row looks like a header rather than data: no cell of its own is a code while a later row has one.
 *
 * @param rows The parsed rows.
 * @returns True for a header; false for a single row, which gives nothing to compare.
 */
export function looksLikeHeader(rows: string[][]): boolean {
    const first = rows[0];

    if (!first || rows.length < 2) return false;

    return !first.some(isDigitsOnly) && rows.slice(1).some(row => row.some(isDigitsOnly));
}

/**
 * Whether a cell, its armour removed, is nothing but digits.
 *
 * @param cell The cell's text.
 * @returns True for a code.
 */
function isDigitsOnly(cell: string): boolean {
    return /^\d+$/.test(unarmourCell(cell));
}
