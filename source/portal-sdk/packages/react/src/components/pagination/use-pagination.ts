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

import { useMemo } from 'react';

import { buildPageRange } from './page-range';

/**
 * The pages a pager shows and the moves off its Prev and Next buttons, clamped to the first and last page.
 *
 * @param current The current page, 1-indexed.
 * @param last The last page, 1-indexed and inclusive.
 * @param onChange Called with the page to go to, 1-indexed.
 * @returns The visible page range and the two step handlers.
 */
export function usePagination(current: number, last: number, onChange: (page: number) => void) {
    const visiblePages = useMemo(() => buildPageRange(current, last), [current, last]);

    const goToPrevious = () => onChange(Math.max(1, current - 1));
    const goToNext = () => onChange(Math.min(last, current + 1));

    return { visiblePages, goToPrevious, goToNext };
}
