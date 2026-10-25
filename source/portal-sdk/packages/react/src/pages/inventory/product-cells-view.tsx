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

import type { RowProduct } from './inventory-product-model';
import { t } from '../../i18n/index';

/**
 * A row's product photograph, or an empty frame in its place.
 *
 * @param props What the row shows.
 * @returns The thumbnail.
 */
export function ProductThumbView({ product }: { product: RowProduct }) {
    if (product.kind === 'product' && product.thumbUrl !== null) {
        return <img className="inv-thumb" src={product.thumbUrl} alt="" loading="lazy" />;
    }

    return <div className="inv-thumb-empty" aria-hidden="true" />;
}

/**
 * A row's product name, or that the catalog does not carry its UPC.
 *
 * @param props What the row shows.
 * @returns The name, the notice, or nothing.
 */
export function ProductNameView({ product }: { product: RowProduct }) {
    if (product.kind === 'unknown') return <span className="inv-name is-unknown">{t('Not in our catalog')}</span>;

    if (product.kind === 'product') {
        return (
            <span className="inv-name" title={product.title}>
                {product.title}
            </span>
        );
    }

    return null;
}
