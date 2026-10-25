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

import { useEffect, useState } from 'react';

import { useHost } from '../../../host/context';
import { openInStoreLabel } from '../lib/product-detail-model';

/** Where the product opens in the store's own admin, and the button's words. */
export type StoreProductLink = { url: string; label: string };

/**
 * Asks the host, once per product, where the product opens in the store's own admin.
 *
 * @param productId FFL Monkey's product id, NaN when the address names none.
 * @returns The link, or null while asking, when the host cannot open products, or when the store does not have this one.
 */
export function useStoreProductLink(productId: number): StoreProductLink | null {
    const host = useHost();
    const [url, setUrl] = useState<string | null>(null);
    const products = host.products;

    useEffect(() => {
        setUrl(null);

        if (products === undefined || !Number.isFinite(productId)) return undefined;

        let isCurrent = true;

        products
            .edit(productId)
            .then(answer => {
                if (isCurrent) setUrl(answer);
            })
            .catch(() => {
                if (isCurrent) setUrl(null);
            });

        return () => {
            isCurrent = false;
        };
    }, [products, productId]);

    return url === null ? null : { url, label: openInStoreLabel(host.platform) };
}
