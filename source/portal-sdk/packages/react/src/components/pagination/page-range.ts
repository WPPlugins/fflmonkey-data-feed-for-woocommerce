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

/** A page number, or the gap between two that are not shown. */
export type PageRangeEntry = number | '…';

/**
 * The page numbers to show: all of them up to seven, otherwise the first, the last, and a window of one around the current page.
 *
 * @param current The current page, 1-indexed.
 * @param last The last page, 1-indexed and inclusive.
 * @returns The page numbers in order, with a gap marker where pages are skipped.
 */
export function buildPageRange(current: number, last: number): PageRangeEntry[] {
    if (last <= 7) {
        return Array.from({ length: last }, (_, position) => position + 1);
    }
    const pages: PageRangeEntry[] = [1];
    if (current > 3) pages.push('…');
    for (let page = Math.max(2, current - 1); page <= Math.min(last - 1, current + 1); page++) {
        pages.push(page);
    }
    if (current < last - 2) pages.push('…');
    pages.push(last);
    return pages;
}
