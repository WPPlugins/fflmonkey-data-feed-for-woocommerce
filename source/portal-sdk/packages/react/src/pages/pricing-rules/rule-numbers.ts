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
 * A count with US thousands separators.
 *
 * @param value The number to write.
 * @returns The number, grouped.
 */
export function formatCount(value: number): string {
    return value.toLocaleString('en-US');
}

/**
 * A count with a trailing "+" when the preview stopped counting.
 *
 * @param count The number the preview reached.
 * @param isCapped Whether the preview stopped before the end.
 * @returns The count, with "+" when capped.
 */
export function cappedCount(count: number, isCapped: boolean): string {
    return formatCount(count) + (isCapped ? '+' : '');
}

/**
 * A money string from the preview as a number, or null when there is none.
 *
 * @param raw The string the server sent, or nothing.
 * @returns The number, or null.
 */
export function numberOf(raw: string | null | undefined): number | null {
    if (raw === null || raw === undefined || raw === '') return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
}
