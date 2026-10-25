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

/**
 * Wraps a code as `="…"`, so a spreadsheet keeps it as text rather than a number.
 *
 * @param value The cell's text.
 * @returns The armoured cell, inner quotes doubled.
 */
export function armourCell(value: string): string {
    return `="${value.replace(/"/g, '""')}"`;
}

/**
 * Undoes `armourCell`, and strips the leading apostrophe a spreadsheet marks text with.
 *
 * @param value The cell as read back.
 * @returns The plain text, trimmed.
 */
export function unarmourCell(value: string): string {
    const trimmed = value.trim();
    const formula = /^="(.*)"$/s.exec(trimmed);

    if (formula) return formula[1].replace(/""/g, '"');

    if (trimmed.startsWith("'")) return trimmed.slice(1);

    return trimmed;
}
