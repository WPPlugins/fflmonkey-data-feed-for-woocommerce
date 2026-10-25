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

import type { MouseEvent } from 'react';

import { t } from '../../../i18n/index';
import { LoadingStatus, SkeletonRows, type SkeletonColumn } from '../../../shared/skeleton';
import type { ProductFeedFilters, ProductFeedRow, SortColumn, SortDirection } from '../api';
import type { IdFilterKey } from '../hooks/use-product-feed-filters';
import { SORTABLE_COLUMNS, type EmptyState } from '../lib/product-feed-model';
import { Row } from './row';
import { SortableHeader } from './sortable-header';

/** The table's columns while the first rows load: a photograph's square, then bars as wide as real values. */
const SKELETON_COLUMNS: readonly SkeletonColumn[] = [
    { width: 40, height: 40 },
    { width: [260, 200, 300, 230] },
    { width: 100 },
    { width: [90, 110, 70] },
    { width: [100, 80, 120] },
    { width: 60, cellClassName: 'pf-cost' },
    { width: 60, cellClassName: 'pf-cost' },
    { width: 60, cellClassName: 'pf-cost' },
    { width: 28, cellClassName: 'pf-stock' },
];

/** How many rows the table shows while the first rows load. */
const SKELETON_ROW_COUNT = 10;

/** A link to another screen: its href for a new tab, and the click that routes there. */
type ScreenLink = { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void };

type ProductFeedTableViewProps = {
    rows: ProductFeedRow[];
    isFetching: boolean;
    emptyState: EmptyState;
    distributorsLink: ScreenLink;
    sortColumn: SortColumn;
    sortDirection: SortDirection;
    onSort: (column: SortColumn) => void;
    onApply: (patch: Partial<ProductFeedFilters>) => void;
    onClearFilters: () => void;
    onToggleIdFilter: (key: IdFilterKey, id: number) => void;
    onPreviewImages: (id: number) => void;
};

/**
 * The table: the sortable headings, the rows, loading, and what an empty list says (see `emptyStateFor`).
 * The first rows load as skeleton rows under the real headings; stale rows stay on screen, dimmed, while the next set loads.
 *
 * @param props The rows, the request's state, the empty state, the sort in effect, and the handlers.
 * @returns The table's markup.
 */
export function ProductFeedTableView({
    rows,
    isFetching,
    emptyState,
    distributorsLink,
    sortColumn,
    sortDirection,
    onSort,
    onApply,
    onClearFilters,
    onToggleIdFilter,
    onPreviewImages,
}: ProductFeedTableViewProps) {
    return (
        <>
        {isFetching && rows.length === 0 && <LoadingStatus label={t('Loading products…')} />}
        <div
            className={'pf-table-scroll' + (isFetching && rows.length > 0 ? ' is-refreshing' : '')}
            aria-busy={isFetching}
        >
        {isFetching && rows.length > 0 && <div className="pf-progress" aria-hidden="true" />}
        <table className="table pf-table-compact">
            <thead>
                <tr>
                    <th style={{ width: 52 }}>{t('Image')}</th>
                    {SORTABLE_COLUMNS.map(heading => (
                        <SortableHeader
                            key={heading.column}
                            column={heading.column}
                            label={t(heading.label)}
                            width={heading.width}
                            align={heading.align}
                            title={heading.title && t(heading.title)}
                            active={sortColumn}
                            direction={sortDirection}
                            onSort={onSort}
                        />
                    ))}
                </tr>
            </thead>
            {isFetching && rows.length === 0 ? (
                <SkeletonRows columns={SKELETON_COLUMNS} rows={SKELETON_ROW_COUNT} rowClassName="pf-row pf-skeleton-row" />
            ) : (
            <tbody>
                {rows.length === 0 ? (
                    <tr>
                        <td colSpan={9} className="pf-empty">
                            <EmptyMessage
                                state={emptyState}
                                distributorsLink={distributorsLink}
                                onApply={onApply}
                                onClearFilters={onClearFilters}
                            />
                        </td>
                    </tr>
                ) : (
                    rows.map(row => (
                        <Row
                            key={row.id}
                            row={row}
                            onFilterManufacturer={id =>
                                onToggleIdFilter('manufacturer_ids', id)
                            }
                            onFilterCategory={id => onToggleIdFilter('category_ids', id)}
                            onPreviewImages={onPreviewImages}
                        />
                    ))
                )}
            </tbody>
            )}
        </table>
        </div>
        </>
    );
}

type EmptyMessageProps = {
    state: EmptyState;
    distributorsLink: ScreenLink;
    onApply: (patch: Partial<ProductFeedFilters>) => void;
    onClearFilters: () => void;
};

/**
 * What the table says when the list is empty, and the one thing to do about it.
 *
 * @param props The empty state, the Distributors link, and the handlers.
 * @returns The message.
 */
function EmptyMessage({ state, distributorsLink, onApply, onClearFilters }: EmptyMessageProps) {
    switch (state) {
        case 'no_distributors':
            return (
                <>
                    <p className="lead">{t('No distributors are connected yet.')}</p>
                    <p>{t('Your products come from the distributors you buy from. Choose at least one to start.')}</p>
                    <p>
                        <a href={distributorsLink.href} className="button" onClick={distributorsLink.onClick}>
                            {t('Choose your distributors')}
                        </a>
                    </p>
                </>
            );
        case 'nothing_in_store':
            return (
                <>
                    <p className="lead">{t('Nothing is reaching your store yet.')}</p>
                    <p>
                        {t(
                            'That is either because no distributor you buy from has stock right now, or because the first sync has not run.',
                        )}
                    </p>
                    <p>
                        <button type="button" className="button" onClick={() => onApply({ visibility: 'all', page: 1 })}>
                            {t('Browse the full catalogue')}
                        </button>
                    </p>
                </>
            );
        case 'no_match':
            return (
                <>
                    <p className="lead">{t('No products match these filters.')}</p>
                    <p>
                        <button type="button" className="button" onClick={onClearFilters}>
                            {t('Clear filters')}
                        </button>
                    </p>
                </>
            );
        case 'nothing_carried':
            return (
                <>
                    <p className="lead">{t('No products here.')}</p>
                    <p>{t('Products from your distributors appear here after their first sync.')}</p>
                </>
            );
    }
}
