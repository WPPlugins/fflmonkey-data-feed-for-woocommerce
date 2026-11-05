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

import { useState } from 'react';

import { useHost } from '../../../host/context';
import { t } from '../../../i18n/index';
import { platformWords } from '../../../lib/platform-words';
import { useImportFigure } from '../../../lib/use-import-figure';
import { useListPlace } from '../../../shared/use-list-place';
import { useOwnWebsite } from '../../license/use-own-website';
import type { ProductFeedFilters } from '../api';
import { matchCountText, showProductsLabel } from '../lib/filters-drawer-model';
import { emptyStateFor, storeSentence } from '../lib/product-feed-model';
import { useImagePreview } from './use-image-preview';
import { useProductFeedData } from './use-product-feed-data';
import { useProductFeedFilters } from './use-product-feed-filters';
import { useSearchInput } from './use-search-input';

export type ProductFeedPage = ReturnType<typeof useProductFeedPage>;

/**
 * Everything the product feed page shows and does: the list and its state, how much of it is in the store, the filters,
 * the search box, the filters panel and the count it shows, the image preview, what an empty
 * table says, and the place the merchant left the list at for a product, restored on the way back.
 *
 * @returns The page's state and handlers, for `ProductFeedView`.
 */
export function useProductFeedPage() {
    const list = useProductFeedFilters();
    const search = useSearchInput(list.filters.search, term => list.applyFilters({ search: term, page: 1 }));
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const data = useProductFeedData({ ...list.filters, sort: list.sortColumn, dir: list.sortDirection });
    const preview = useImagePreview();
    const listRef = useListPlace(data.rows.length > 0 || !data.isFetching);
    const { figure, readiness } = useImportFigure();
    const { platform } = useHost();
    const isOwnWebsite = useOwnWebsite();

    const clearFilters = () => {
        search.reset();
        list.clearAll();
    };

    return {
        ...list,
        ...data,
        isSearching: data.isFetching && Boolean(list.filters.search),
        storeLine: figure && !isOwnWebsite ? storeSentence(figure) : null,
        productsLink: readiness?.products_url && !isOwnWebsite ? { url: readiness.products_url, label: t(platformWords(platform).seeProducts) } : null,
        search,
        preview,
        listRef,
        isFiltersOpen,
        toggleFilters: () => setIsFiltersOpen(isOpen => !isOpen),
        closeFilters: () => setIsFiltersOpen(false),
        showProductsLabel: showProductsLabel(data.meta?.total, data.isFetching),
        matchCountText: matchCountText(data.meta?.total),
        applyPanelFilters: (patch: Partial<ProductFeedFilters>) => list.applyFilters({ ...patch, page: 1 }),
        clearFilters,
        emptyState: emptyStateFor(list.filters),
    };
}
