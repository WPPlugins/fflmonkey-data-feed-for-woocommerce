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
import type { ProductDetailPage } from '../hooks/use-product-detail-page';
import { AttributesTable } from './attributes-table';
import { ComplianceSectionView } from './compliance-view';
import { BackLink } from './back-link';
import { DetailIdentityView, DetailPhotosView } from './detail-header-view';
import { ImageLightbox } from './image-lightbox';
import { ProductDetailSkeletonView } from './product-detail-skeleton-view';
import { ProductHistoryView } from './product-history-view';
import { SourcesTableView } from './sources-table-view';
import { StatsStripView } from './stats-strip-view';
import { WhyThisPrice } from './why-this-price';

/**
 * The product detail page's markup in each of its states: an invalid id, loading (its skeleton), an error, and the product in two
 * columns (the photographs and attributes on the left; the identity, why this price, the sources with their totals and
 * the description on the right), then the log, a second Back, and the lightbox while open.
 *
 * @param props The page's state, from `useProductDetailPage`.
 * @returns The page's markup.
 */
export function ProductDetailView({ page }: { page: ProductDetailPage }) {
    if (page.status === 'invalid_id') {
        return (
            <div className="content-wrapper">
                <div className="notice notice-error">
                    <p>{t('Invalid product id.')}</p>
                </div>
            </div>
        );
    }

    if (page.status === 'loading') {
        return <ProductDetailSkeletonView />;
    }

    if (page.status === 'error') {
        return (
            <div className="content-wrapper">
                <BackLink />

                <div className="notice notice-error">
                    <h2>{page.httpStatus === 404 ? t('Product not available') : t('Could not load product')}</h2>
                    <p>
                        {page.httpStatus === 404
                            ? t("This product isn't carried by any of your enabled distributors. Check your distributor selection or browse the product feed for products available to your store.")
                            : t('The product detail endpoint returned an error. Try refreshing or check your network.')}
                    </p>
                </div>
            </div>
        );
    }

    const { product, images } = page;

    return (
        <div className="content-wrapper pf-detail-page">
            <BackLink />

            <div className="pf-detail-columns">
                <div className="pf-detail-side">
                    <DetailPhotosView
                        product={product}
                        images={images}
                        selectedIndex={page.selectedImage}
                        onSelectImage={page.selectImage}
                        onShowImage={page.showImage}
                    />

                    {Object.keys(product.attributes).length > 0 && (
                        <Section title={t('Attributes')}>
                            <AttributesTable rows={page.specificationRows} />
                        </Section>
                    )}
                </div>

                <div className="pf-detail-main">
                    <DetailIdentityView
                        product={product}
                        breadcrumbSegments={page.breadcrumbSegments}
                        identityChips={page.identityChips}
                        storeLink={page.storeLink}
                    />

                    <WhyThisPrice pricing={page.pricing} />

                    {page.compliance && <ComplianceSectionView section={page.compliance} />}

                    <SourcesTableView sources={page.sources} ownStock={page.ownStock} />
                    <StatsStripView stats={page.stats} />

                    {product.description && (
                        <Section title={t('Description')}>
                            <div
                                className={'pf-detail-description' + (page.isDescriptionLong && !page.isDescriptionOpen ? ' is-folded' : '')}
                                dangerouslySetInnerHTML={{ __html: product.description }}
                            />
                            {page.isDescriptionLong && (
                                <button
                                    type="button"
                                    className="pf-link-btn pf-detail-more"
                                    aria-expanded={page.isDescriptionOpen}
                                    onClick={page.toggleDescription}
                                >
                                    {page.isDescriptionOpen ? t('Show less') : t('Show the whole description')}
                                </button>
                            )}
                        </Section>
                    )}
                </div>
            </div>

            <ProductHistoryView history={page.history} />

            <div className="pf-detail-back">
                <button type="button" className="pagination-btn" onClick={page.goBack}>
                    {t('Back')}
                </button>
            </div>

            {page.lightboxIndex !== null && images.length > 0 && (
                <ImageLightbox
                    images={images}
                    index={page.lightboxIndex}
                    onIndex={page.showImage}
                    onClose={page.closeLightbox}
                    title={product.title}
                />
            )}
        </div>
    );
}

/** A titled part of the detail page. */
function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="pf-detail-section">
            <h3 className="pf-detail-section-title">{title}</h3>
            <div className="pf-detail-section-body">{children}</div>
        </div>
    );
}
