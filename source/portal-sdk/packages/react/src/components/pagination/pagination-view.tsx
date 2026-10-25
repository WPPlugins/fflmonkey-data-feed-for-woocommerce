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

import { t } from '../../i18n/index';

import type { PageRangeEntry } from './page-range';

type PaginationViewProps = {
    current: number;
    last: number;
    visiblePages: PageRangeEntry[];
    onChange: (page: number) => void;
    onPrevious: () => void;
    onNext: () => void;
};

/**
 * The pager's markup: Prev, the visible page numbers with gaps, Next.
 *
 * @param props The pages to show and the handlers for each button.
 * @returns The pager.
 */
export function PaginationView({ current, last, visiblePages, onChange, onPrevious, onNext }: PaginationViewProps) {
    return (
        <div className="pagination">
            <button
                type="button"
                className="pagination-btn"
                onClick={onPrevious}
                disabled={current <= 1}
            >
                {t('Prev')}
            </button>
            {visiblePages.map((page, position) =>
                page === '…' ? (
                    <span key={`gap-${position}`} className="pagination-gap">
                        …
                    </span>
                ) : (
                    <button
                        key={page}
                        type="button"
                        className={page === current ? 'pagination-btn is-active' : 'pagination-btn'}
                        onClick={() => onChange(page)}
                        disabled={page === current}
                    >
                        {page}
                    </button>
                )
            )}
            <button
                type="button"
                className="pagination-btn"
                onClick={onNext}
                disabled={current >= last}
            >
                {t('Next')}
            </button>
        </div>
    );
}
