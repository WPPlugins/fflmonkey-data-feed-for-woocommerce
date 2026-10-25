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

import type { MerchantInventoryItem } from './api';
import { ProductNameView, ProductThumbView } from './product-cells-view';
import { useRowProduct } from './use-row-product';

type ProductCellProps = { data?: MerchantInventoryItem; node?: { rowPinned?: 'top' | 'bottom' | null } };

/**
 * The Image column's cell: the row's product photograph.
 *
 * @param props The row and its node, as the grid passes them.
 * @returns The thumbnail.
 */
export function ProductImageCell({ data, node }: ProductCellProps) {
    return <ProductThumbView product={useRowProduct(data, node?.rowPinned === 'top')} />;
}

/**
 * The Name column's cell: the row's product name.
 *
 * @param props The row and its node, as the grid passes them.
 * @returns The name.
 */
export function ProductNameCell({ data, node }: ProductCellProps) {
    return <ProductNameView product={useRowProduct(data, node?.rowPinned === 'top')} />;
}
