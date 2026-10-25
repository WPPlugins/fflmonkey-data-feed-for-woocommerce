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

import { armourCell } from './csv-armour';

/**
 * Renders rows as CSV text, every cell armoured, with a BOM and CRLF line ends.
 *
 * @param header The column names.
 * @param rows The data rows.
 * @returns The file's text.
 */
export function toCsv(header: string[], rows: string[][]): string {
    const line = (cells: string[]) => cells.map(armourCell).join(',');

    return `﻿${[line(header), ...rows.map(line)].join('\r\n')}\r\n`;
}

/**
 * Hands the browser a file to save, through a blob URL and a synthetic click.
 *
 * @param fileName The name the browser saves it as.
 * @param text The file's text.
 */
export function downloadCsv(fileName: string, text: string): void {
    const objectUrl = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');

    anchor.href = objectUrl;
    anchor.download = fileName;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
}
