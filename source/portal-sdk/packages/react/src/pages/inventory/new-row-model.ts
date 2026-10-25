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

/** The new row's fields, as typed. */
export type NewRowFields = {
    upc: string;
    sku: string;
    stock: string;
    price: string;
    costPrice: string;
    notes: string;
};

/** The new row as it starts: no price, so it waits for one. */
export const EMPTY_NEW_ROW: NewRowFields = { upc: '', sku: '', stock: '0', price: '', costPrice: '', notes: '' };

/** What the new row saves: the UPC and the body the PUT carries. */
export type NewRowRequest = {
    upc: string;
    body: {
        stock: number;
        price: string;
        cost_price: string | null;
        sku: string | null;
        notes: string | null;
    };
};

/**
 * Whether a price can be saved: above zero, at most two decimals.
 *
 * @param value The price as typed.
 * @returns True for a selling price.
 */
export function isSellingPrice(value: string): boolean {
    const trimmed = value.trim();

    return /^\d+(\.\d{1,2})?$/.test(trimmed) && Number(trimmed) > 0;
}

/**
 * The request the new row sends: the UPC trimmed, blank optional fields as null.
 *
 * @param fields The new row's fields.
 * @returns The UPC and the body.
 */
export function newRowRequest(fields: NewRowFields): NewRowRequest {
    return {
        upc: fields.upc.trim(),
        body: {
            stock: Number(fields.stock) || 0,
            price: fields.price.trim(),
            cost_price: fields.costPrice || null,
            sku: fields.sku || null,
            notes: fields.notes || null,
        },
    };
}
