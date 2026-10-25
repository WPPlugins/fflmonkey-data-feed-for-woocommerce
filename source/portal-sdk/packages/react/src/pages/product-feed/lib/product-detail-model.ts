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

import type { PortalHost } from '../../../../../core/src/index';
import { t } from '../../../i18n/index';
import type { ProductDetailPayload } from '../api';

type DetailProduct = ProductDetailPayload['product'];

/** An identifier chip: its label and the value to copy, or null when the product has none. */
export type IdentityChip = { label: string; value: string | null };

/**
 * The breadcrumb's segments, general to specific: product class, category, manufacturer, each only when named.
 *
 * @param product The product.
 * @returns The segments to show.
 */
export function breadcrumbSegments(product: DetailProduct): string[] {
    return [
        product.product_class.name,
        product.category.name,
        product.manufacturer.name,
    ].filter((segment): segment is string => Boolean(segment));
}

/**
 * The identifier chips: SKU and UPC always, MPN only when the product has one.
 *
 * @param product The product.
 * @returns The chips, in order.
 */
export function identityChips(product: DetailProduct): IdentityChip[] {
    return [
        { label: 'SKU', value: product.sku },
        { label: 'UPC', value: product.upc },
        ...(product.model_number
            ? [{ label: 'MPN', value: product.model_number }]
            : []),
    ];
}

/**
 * The words on the button that opens the product in the store's own admin.
 *
 * @param platform The platform hosting the screens.
 * @returns "Open in WordPress" on WooCommerce, otherwise a word for the store's admin.
 */
export function openInStoreLabel(platform: PortalHost['platform']): string {
    return platform === 'woocommerce' ? t('Open in WordPress') : t('Open in your store admin');
}

/** How much text a description shows before it folds behind "Show the whole description". */
export const DESCRIPTION_FOLD_CHARACTERS = 500;

/**
 * Whether a description is long enough to fold.
 *
 * @param html The description's markup, or null.
 * @returns Whether its text runs past the fold.
 */
export function isLongDescription(html: string | null): boolean {
    if (!html) return false;

    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().length > DESCRIPTION_FOLD_CHARACTERS;
}
