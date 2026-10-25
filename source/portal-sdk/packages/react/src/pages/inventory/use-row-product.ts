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

import { useContext } from 'react';

import { useLookupCatalogProductQuery, type MerchantInventoryItem } from './api';
import { draftKeyOf } from './draft-row-model';
import { NO_PRODUCT, isLookupUpc, rowProduct, typedRowProduct, upcToLookUp, type RowProduct } from './inventory-product-model';
import { TypedUpcsContext } from './use-typed-upcs';

/**
 * What a row's Image and Name columns show: a stored row's product as the backend sent it; a new row's from the catalog,
 * looked up from the UPC typed in it so far or entered.
 *
 * @param data The row, as the grid passes it.
 * @param isNewRow Whether it is one of the new rows at the top.
 * @returns The row's product, unknown, or nothing.
 */
export function useRowProduct(data: MerchantInventoryItem | undefined, isNewRow: boolean): RowProduct {
    const typedUpcs = useContext(TypedUpcsContext);
    const key = draftKeyOf(data);
    const upc = isNewRow ? upcToLookUp((key !== null ? typedUpcs.get(key) : undefined) ?? data?.upc ?? '') : null;
    const lookup = useLookupCatalogProductQuery(upc ?? '', { skip: upc === null || !isLookupUpc(upc) });

    if (!data) return NO_PRODUCT;

    return isNewRow ? typedRowProduct(upc, lookup) : rowProduct(data.product);
}
