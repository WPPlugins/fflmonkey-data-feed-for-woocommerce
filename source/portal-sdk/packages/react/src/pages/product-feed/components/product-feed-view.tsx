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

import { Pagination } from '../../../components/pagination/pagination';
import { t, tn } from '../../../i18n/index';
import type { ProductFeedPage } from '../hooks/use-product-feed-page';
import { FiltersDrawer } from './filters-drawer';
import { ImageLightbox } from './image-lightbox';
import { ProductFeedTableView } from './product-feed-table-view';
import { ProductFeedToolbarView } from './product-feed-toolbar-view';

/**
 * The product feed page's markup: the header, the toolbar, the line saying what the filters keep, the filters panel
 * when open, the table, the pagination, and the image preview once its photographs have arrived.
 *
 * @param props The page's state and handlers, from `useProductFeedPage`.
 * @returns The page's markup.
 */
export function ProductFeedView({ page }: { page: ProductFeedPage }) {
    return (
        <div className="content-wrapper">
            <div className="content-header">
                <h3>
                    {t('Product feed')}{' '}
                    <span style={{ opacity: 0.6 }}>
                        ({page.meta ? tn('{count} product', '{count} products', page.meta.total, { count: page.meta.total.toLocaleString('en-US') }) : '…'})
                    </span>
                </h3>
            </div>

            <p className="content-description">
                {t('What your distributors offer, at your prices.')}
                {page.storeLine && <> {page.storeLine}</>}
                {page.productsLink && (
                    <>
                        {' '}
                        <a href={page.productsLink.url} target="_top">{page.productsLink.label}</a>
                    </>
                )}
            </p>

            {page.isError && (
                <div className="notice notice-error">
                    <p>
                        {t('Could not load product feed: {message}', { message: page.errorMessage })}
                    </p>
                </div>
            )}

            <div id="product-feed-table" ref={page.listRef}>
                <ProductFeedToolbarView
                    searchInput={page.search.searchInput}
                    isSearching={page.isSearching}
                    isFiltersOpen={page.isFiltersOpen}
                    activeFilterCount={page.activeFilterCount}
                    onSearchInputChange={page.search.handleChange}
                    onSearchSubmit={page.search.handleSubmit}
                    onFiltersToggle={page.toggleFilters}
                />

                {page.activeFilterCount > 0 && (
                    <p className="pf-resultline">
                        <span>{page.matchCountText}</span>
                        <button type="button" className="pf-link-btn" onClick={page.clearFilters}>
                            {t('Clear all filters')}
                        </button>
                    </p>
                )}

                {page.isFiltersOpen && (
                    <FiltersDrawer
                        filters={page.filters}
                        onApply={page.applyPanelFilters}
                        onClear={page.clearFilters}
                        onClose={page.closeFilters}
                        showLabel={page.showProductsLabel}
                        manufacturerOptions={page.filterOptions?.manufacturers ?? []}
                        categoryOptions={page.filterOptions?.categories ?? []}
                        pricingRuleOptions={page.pricingRuleOptions}
                    />
                )}

                <ProductFeedTableView
                    rows={page.rows}
                    isFetching={page.isFetching}
                    emptyState={page.emptyState}
                    sortColumn={page.sortColumn}
                    sortDirection={page.sortDirection}
                    onSort={page.changeSort}
                    onApply={page.applyFilters}
                    onClearFilters={page.clearFilters}
                    onToggleIdFilter={page.toggleIdFilter}
                    onPreviewImages={page.preview.open}
                />

                {page.meta && page.meta.last_page > 1 && (
                    <Pagination
                        current={page.meta.page}
                        last={page.meta.last_page}
                        onChange={page.changePage}
                    />
                )}
            </div>

            {page.preview.isOpen && page.preview.images.length > 0 && (
                <ImageLightbox
                    images={page.preview.images}
                    index={page.preview.index}
                    onIndex={page.preview.setIndex}
                    onClose={page.preview.close}
                    title={page.preview.title}
                />
            )}
        </div>
    );
}
