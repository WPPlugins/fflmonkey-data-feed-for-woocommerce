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

import { looksLikeHeader, parseCsv, unarmourCell } from '../../lib/csv';

/**
 * The codes in a spreadsheet file: the column that holds them, without its header.
 *
 * @param text The file's text.
 * @returns The column's cells that are not empty, in file order.
 */
export function codesFromCsv(text: string): string[] {
    const rows = parseCsv(text);
    if (rows.length === 0) return [];

    const hasHeader = looksLikeHeader(rows);
    const column = guessColumn(rows, hasHeader, 'UPC');

    return rows
        .slice(hasHeader ? 1 : 0)
        .map(row => unarmourCell(row[column] ?? ''))
        .filter(code => code !== '');
}

/**
 * Which column probably holds the codes: one named for them, else the one whose cells most often look like one.
 *
 * @param rows The parsed file.
 * @param hasHeader True when the first row is a header.
 * @param noun 'UPC' or 'SKU', which a header may be named after.
 * @returns The column's index.
 */
export function guessColumn(rows: string[][], hasHeader: boolean, noun: string): number {
    if (hasHeader) {
        const named = namedColumn(rows[0], noun);
        if (named !== -1) return named;
    }

    return likeliestColumn(hasHeader ? rows.slice(1) : rows, columnCount(rows));
}

/**
 * The column whose header names the code.
 *
 * @param header The first row.
 * @param noun 'UPC' or 'SKU'.
 * @returns Its index, or -1 when no header names it.
 */
function namedColumn(header: string[], noun: string): number {
    const wanted = noun.toLowerCase();

    return header.findIndex(cell => {
        const name = unarmourCell(cell).toLowerCase();

        return name === wanted || name === `${wanted}s` || name === 'barcode' || name === 'code';
    });
}

/**
 * The column with the most cells that look like a code.
 *
 * @param body The data rows.
 * @param width How many columns the file has.
 * @returns The index of the best column, the first on a tie.
 */
function likeliestColumn(body: string[][], width: number): number {
    let best = 0;
    let bestScore = -1;

    for (let column = 0; column < width; column++) {
        const score = body.filter(row => /^\d{6,14}$/.test(unarmourCell(row[column] ?? ''))).length;
        if (score > bestScore) {
            best = column;
            bestScore = score;
        }
    }

    return best;
}

/**
 * How many columns the file has.
 *
 * @param rows The parsed file.
 * @returns The widest row's length, at least 1.
 */
function columnCount(rows: string[][]): number {
    return Math.max(...rows.map(row => row.length), 1);
}
