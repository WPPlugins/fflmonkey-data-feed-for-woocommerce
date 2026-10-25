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

import { PaginationView } from './pagination-view';
import { usePagination } from './use-pagination';

type PaginationProps = {
    /** 1-indexed current page. */
    current: number;
    /** 1-indexed last page (inclusive). */
    last: number;
    /** Page-change handler (1-indexed). */
    onChange: (page: number) => void;
};

/**
 * A pager in wp-admin's style: Prev, the page numbers with gaps around the current one, Next.
 *
 * @param props The current and last page, and the handler for a page change.
 * @returns The pager, or nothing when there is one page or none.
 */
export function Pagination({ current, last, onChange }: PaginationProps) {
    const pagination = usePagination(current, last, onChange);

    if (last <= 1) return null;

    return (
        <PaginationView
            current={current}
            last={last}
            visiblePages={pagination.visiblePages}
            onChange={onChange}
            onPrevious={pagination.goToPrevious}
            onNext={pagination.goToNext}
        />
    );
}
