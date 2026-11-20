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

import { t } from '../../../i18n/index';
import type { ProductDetailPayload, ProductImage } from '../api';
import type { StoreProductLink } from '../hooks/use-store-product-link';
import type { IdentityChip } from '../lib/product-detail-model';
import { IdChips } from './id-chips';
import { NoPhotoView } from './no-photo-view';

type DetailPhotosViewProps = {
    product: ProductDetailPayload['product'];
    images: ProductImage[];
    /** Which photograph the large frame shows. */
    selectedIndex: number;
    onSelectImage: (index: number) => void;
    onShowImage: (index: number) => void;
};

type DetailIdentityViewProps = {
    product: ProductDetailPayload['product'];
    breadcrumbSegments: string[];
    identityChips: IdentityChip[];
    storeLink: StoreProductLink | null;
};

/**
 * The photographs: the one selected, large, as a button that opens it full size, and a thumbnail of each that
 * selects it when pointed at, focused or pressed.
 *
 * @param props The product, its photographs, the selected one, and the callbacks that select one and open it.
 * @returns The photographs' markup.
 */
export function DetailPhotosView({ product, images, selectedIndex, onSelectImage, onShowImage }: DetailPhotosViewProps) {
    const shown = images[selectedIndex] ?? images[0];

    return (
        <div className="pf-detail-hero">
            {shown ? (
                <>
                    <button
                        type="button"
                        className="pf-detail-hero-button"
                        onClick={() => onShowImage(images.indexOf(shown))}
                        aria-label={
                            images.length > 1
                                ? t('View all {count} images full size', { count: images.length })
                                : t('View image full size')
                        }
                    >
                        <img src={shown.url} alt={product.title} />
                        <span className="pf-detail-hero-zoom" aria-hidden="true">
                            ⤢
                        </span>
                    </button>

                    {images.length > 1 && (
                        <div className="pf-detail-thumbs">
                            {images.map((image, position) => (
                                <button
                                    key={image.id}
                                    type="button"
                                    className={'pf-detail-thumb' + (image === shown ? ' is-current' : '')}
                                    aria-pressed={image === shown}
                                    onClick={() => onSelectImage(position)}
                                    onMouseEnter={() => onSelectImage(position)}
                                    onFocus={() => onSelectImage(position)}
                                    aria-label={t('Show photo {number}', { number: position + 1 })}
                                >
                                    <img src={image.thumb_url} alt="" />
                                </button>
                            ))}
                        </div>
                    )}
                </>
            ) : product.image_url ? (
                <img src={product.image_url} alt={product.title} />
            ) : (
                <NoPhotoView className="pf-detail-hero-empty" />
            )}
        </div>
    );
}

/**
 * What the product is: the breadcrumb, the title, the identifier chips and the way to it in the store's own admin.
 *
 * @param props The product, the breadcrumb's segments, the chips and the store's link.
 * @returns The identity's markup.
 */
export function DetailIdentityView({ product, breadcrumbSegments, identityChips, storeLink }: DetailIdentityViewProps) {
    return (
        <div className="pf-detail-meta">
            <Breadcrumb segments={breadcrumbSegments} />
            <h1 className="pf-detail-title">{product.title}</h1>

            <IdChips chips={identityChips} />

            {storeLink && (
                <a className="button-secondary pf-detail-open" href={storeLink.url}>
                    {storeLink.label}
                </a>
            )}
        </div>
    );
}

/** The product class, category and manufacturer, general to specific. */
function Breadcrumb({ segments }: { segments: string[] }) {
    if (segments.length === 0) return null;

    return (
        <div className="pf-detail-breadcrumb">
            {segments.map((segment, position) => (
                <span key={`${segment}-${position}`}>
                    {position > 0 && <span className="pf-detail-breadcrumb-sep">›</span>}
                    {segment}
                </span>
            ))}
        </div>
    );
}
