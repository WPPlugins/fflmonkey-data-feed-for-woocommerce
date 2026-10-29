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

import type { ReactNode } from 'react';

import { t } from '../../../i18n/index';
import { RecordLink } from '../../../shared/record-link';
import { useImageFallback } from '../../../shared/use-image-fallback';
import type { ProductFeedRow } from '../api';
import { rowCompliance } from '../lib/compliance-model';
import { detailPathFor } from '../lib/row-model';
import { RowComplianceLineView } from './compliance-view';
import { NoPhotoView } from './no-photo-view';

type RowProps = {
    row: ProductFeedRow;
    /** Narrow the list to this manufacturer, or clear it when already alone. */
    onFilterManufacturer: (id: number) => void;
    onFilterCategory: (id: number) => void;
    /** Open the photographs for this product without leaving the list. */
    onPreviewImages: (id: number) => void;
};

/**
 * One product feed table row, marked with its product's id. The thumbnail opens the photographs, the manufacturer and
 * category cells filter the list, and every other cell is a real link to the detail page, so modifier-key clicks work.
 *
 * @param props The row and the three cell actions.
 * @returns The row's markup.
 */
export function Row({ row, onFilterManufacturer, onFilterCategory, onPreviewImages }: RowProps) {
    const to = detailPathFor(row.id);
    const compliance = rowCompliance(row);

    return (
        <tr className="pf-row" data-record-id={row.id}>
            <ThumbCell row={row} to={to} onPreviewImages={onPreviewImages} />
            <CellLink to={to} recordId={row.id}>
                <div className="pf-title">{row.title}</div>
                {compliance && <RowComplianceLineView compliance={compliance} />}
            </CellLink>
            <CellLink to={to} recordId={row.id} className="pf-upc-cell">
                {row.upc ?? t('None')}
            </CellLink>
            <FilterCell
                id={row.manufacturer.id}
                name={row.manufacturer.name}
                filterTitle={t('Show only this manufacturer')}
                onFilter={onFilterManufacturer}
                to={to}
                recordId={row.id}
            />
            <FilterCell
                id={row.category.id}
                name={row.category.name}
                filterTitle={t('Show only this category')}
                onFilter={onFilterCategory}
                to={to}
                recordId={row.id}
            />
            <CellLink to={to} recordId={row.id} className="pf-cost">
                {row.cost !== null ? `$${row.cost}` : t('None')}
            </CellLink>
            <CellLink to={to} recordId={row.id} className="pf-cost pf-cost-muted">
                {row.map !== null ? `$${row.map}` : t('None')}
            </CellLink>
            <CellLink to={to} recordId={row.id} className="pf-cost pf-your-price">
                {row.your_price !== null ? `$${row.your_price}` : t('None')}
            </CellLink>
            <CellLink to={to} recordId={row.id} className="pf-stock">
                {row.stock}
            </CellLink>
        </tr>
    );
}

type ThumbCellProps = {
    row: ProductFeedRow;
    to: string;
    onPreviewImages: (id: number) => void;
};

/**
 * The photo's cell: the thumbnail, which opens the photographs; or, with no photo or one that did not load, the
 * "no photo" square, a link to the detail page as the row's other cells are.
 *
 * @param props The row, its detail path and the preview action.
 * @returns The cell.
 */
function ThumbCell({ row, to, onPreviewImages }: ThumbCellProps) {
    const photo = useImageFallback(row.image_thumb_url);

    if (!photo.isShown) {
        return (
            <CellLink to={to} recordId={row.id}>
                <NoPhotoView className="pf-thumb-empty" />
            </CellLink>
        );
    }

    return (
        <td>
            <button
                type="button"
                className="pf-cell-button pf-thumb-button"
                onClick={() => onPreviewImages(row.id)}
                aria-label={t('View images for {title}', { title: row.title })}
            >
                <img src={row.image_thumb_url ?? undefined} alt="" className="pf-thumb" onError={photo.onError} />
            </button>
        </td>
    );
}

type FilterCellProps = {
    id: number | null;
    name: string | null;
    filterTitle: string;
    onFilter: (id: number) => void;
    to: string;
    recordId: number;
};

/**
 * A cell whose value is also a filter. With no id to filter by it falls back to the detail link.
 *
 * @param props The value's id and name, the filter button's tooltip, the filter callback, the detail path and the product's id.
 * @returns The cell's markup.
 */
function FilterCell({ id, name, filterTitle, onFilter, to, recordId }: FilterCellProps) {
    if (id === null || name === null) {
        return <CellLink to={to} recordId={recordId}>{name ?? t('None')}</CellLink>;
    }

    return (
        <td>
            <button
                type="button"
                className="pf-cell-button pf-filter-cell"
                onClick={() => onFilter(id)}
                title={filterTitle}
            >
                {name}
            </button>
        </td>
    );
}

/** A `<td>` whose entire interior is a single link so all modifier-key clicks work. */
function CellLink({ to, recordId, className, children }: { to: string; recordId: number; className?: string; children: ReactNode }) {
    return (
        <td className={className}>
            <RecordLink to={to} recordId={recordId} className="pf-cell-link">
                {children}
            </RecordLink>
        </td>
    );
}
