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
import { useParams } from 'react-router-dom';

import { useListReturn } from '../../../shared/use-list-return';
import { useGetProductDetailQuery, type OwnStock, type ProductDetailPayload, type ProductImage } from '../api';
import { complianceSection, type ComplianceSection } from '../lib/compliance-model';
import { breadcrumbSegments, identityChips, isLongDescription, type IdentityChip } from '../lib/product-detail-model';
import { PRODUCT_FEED_PATH } from '../lib/row-model';
import { buildSpecificationRows, type SpecificationRow } from '../lib/specifications';
import { useProductHistory, type ProductHistory } from './use-product-history';
import { useStoreProductLink, type StoreProductLink } from './use-store-product-link';

/** The detail page once the product has arrived: its parts, what is derived from them, and the lightbox. */
export type LoadedProductDetail = {
    product: ProductDetailPayload['product'];
    stats: ProductDetailPayload['stats'];
    sources: ProductDetailPayload['sources'];
    ownStock: OwnStock | null;
    pricing: ProductDetailPayload['pricing'];
    /** Where the product is prohibited or needs review, or null where nothing restricts it. */
    compliance: ComplianceSection | null;
    images: ProductImage[];
    breadcrumbSegments: string[];
    identityChips: IdentityChip[];
    specificationRows: SpecificationRow[];
    storeLink: StoreProductLink | null;
    history: ProductHistory;
    /** Whether the description folds behind "Show the whole description". */
    isDescriptionLong: boolean;
    isDescriptionOpen: boolean;
    toggleDescription: () => void;
    /** Which photograph the large frame shows. */
    selectedImage: number;
    selectImage: (index: number) => void;
    /** Which photograph the lightbox shows, or null while it is closed. */
    lightboxIndex: number | null;
    showImage: (index: number) => void;
    closeLightbox: () => void;
    goBack: () => void;
};

/** The detail page's states, in the order they are decided. */
export type ProductDetailPage =
    | { status: 'invalid_id' }
    | { status: 'loading' }
    | { status: 'error'; httpStatus: number | undefined }
    | ({ status: 'loaded' } & LoadedProductDetail);

/**
 * The product detail page: the product named by the route, fetched, with the lightbox's state.
 * Every hook runs before the state is decided, so the hook order is the same on every path.
 *
 * @returns The page's state, for `ProductDetailView`.
 */
export function useProductDetailPage(): ProductDetailPage {
    const { id } = useParams<{ id: string }>();
    const productId = id ? Number(id) : NaN;
    const hasValidId = Number.isFinite(productId);
    const listReturn = useListReturn(PRODUCT_FEED_PATH);
    const { data, isFetching, isError, error } = useGetProductDetailQuery(
        { id: productId },
        { skip: !hasValidId }
    );
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
    const [selectedImage, setSelectedImage] = useState(0);
    const [isDescriptionOpen, setDescriptionOpen] = useState(false);
    const storeLink = useStoreProductLink(productId);
    const history = useProductHistory(productId, hasValidId && Boolean(data) && !isError);

    if (!hasValidId) {
        return { status: 'invalid_id' };
    }

    if (isFetching && !data) {
        return { status: 'loading' };
    }

    if (isError || !data) {
        return { status: 'error', httpStatus: (error as { status?: number })?.status };
    }

    const { product, stats, sources, pricing } = data;

    return {
        status: 'loaded',
        product,
        stats,
        sources,
        ownStock: data.own_stock ?? null,
        pricing,
        compliance: complianceSection(data),
        images: product.images ?? [],
        breadcrumbSegments: breadcrumbSegments(product),
        identityChips: identityChips(product),
        specificationRows: buildSpecificationRows(product.attributes, product.dimensions, product.weight),
        storeLink,
        history,
        isDescriptionLong: isLongDescription(product.description),
        isDescriptionOpen,
        toggleDescription: () => setDescriptionOpen(isOpen => !isOpen),
        selectedImage,
        selectImage: setSelectedImage,
        lightboxIndex,
        showImage: setLightboxIndex,
        closeLightbox: () => setLightboxIndex(null),
        goBack: listReturn.goBack,
    };
}
