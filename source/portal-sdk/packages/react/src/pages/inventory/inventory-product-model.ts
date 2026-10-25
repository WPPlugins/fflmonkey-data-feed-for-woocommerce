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

import type { CatalogProductLookup, InventoryProduct } from './api';
import { photoUrl } from '../../lib/image-variant';

/** The width a row's 40px thumbnail is fetched for, twice its size for sharp screens. */
export const THUMB_WIDTH = 80;

/** A UPC the catalog can be asked about: what the stored rows' key allows. */
const LOOKUP_UPC = /^[0-9A-Za-z-]+$/;

/** What a row's Image and Name columns show: nothing yet, a UPC the catalog does not carry, or its product. */
export type RowProduct =
    | { kind: 'none' }
    | { kind: 'unknown' }
    | { kind: 'product'; title: string; thumbUrl: string | null };

/** Nothing to show: no UPC, or no answer yet. */
export const NO_PRODUCT: RowProduct = { kind: 'none' };

/**
 * What a stored row shows, from the product the backend sent with it.
 *
 * @param product The row's product: null when the catalog has none, undefined when the backend sent no such field.
 * @returns The product, unknown, or nothing.
 */
export function rowProduct(product: InventoryProduct | null | undefined): RowProduct {
    if (product === undefined) return NO_PRODUCT;

    if (product === null) return { kind: 'unknown' };

    return { kind: 'product', title: product.title, thumbUrl: product.image ? photoUrl(product.image, THUMB_WIDTH) : null };
}

/**
 * The UPC a new row asks the catalog about.
 *
 * @param typed The UPC as typed so far, or as entered.
 * @returns The UPC trimmed, or null when nothing is typed.
 */
export function upcToLookUp(typed: string): string | null {
    const upc = typed.trim();

    return upc === '' ? null : upc;
}

/**
 * Whether a UPC can be asked about: one with other characters cannot be stored, so the catalog has no product for it.
 *
 * @param upc The UPC, trimmed.
 * @returns True when it can be looked up.
 */
export function isLookupUpc(upc: string): boolean {
    return LOOKUP_UPC.test(upc);
}

/**
 * What a new row shows for the UPC typed in it, from the catalog's answer.
 *
 * @param upc The UPC typed, or null for none.
 * @param lookup The lookup's answer so far and whether it failed.
 * @returns Nothing while there is no UPC or answer, unknown for a UPC that cannot be stored, else the answer.
 */
export function typedRowProduct(upc: string | null, lookup: { currentData?: CatalogProductLookup; isError: boolean }): RowProduct {
    if (upc === null) return NO_PRODUCT;

    if (!isLookupUpc(upc)) return { kind: 'unknown' };

    if (lookup.isError || lookup.currentData === undefined) return NO_PRODUCT;

    return rowProduct(lookup.currentData.product);
}

/**
 * A money value as the Product feed prints it.
 *
 * @param value The amount as stored, a decimal string.
 * @returns The amount after a dollar sign, or nothing for no amount.
 */
export function moneyText(value: unknown): string {
    if (value === null || value === undefined || value === '') return '';

    return `$${String(value)}`;
}
