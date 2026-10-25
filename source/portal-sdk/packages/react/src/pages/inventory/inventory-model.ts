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

import type { InventoryUpsertBody, MerchantInventoryItem } from './api';
import { t, tn } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

/** The columns the CSV importer expects, as the page states them. */
export const CSV_COLUMNS = 'upc, sku, stock, price, cost_price, notes';

/** The tag after the UPC of a row something outside this page keeps current, and what it means. */
export type SyncTag = { label: string; title: string };

/**
 * The tag a row carries when a connection keeps it current: FastBound, or the store's own system through the Inventory API.
 *
 * @param source The row's source as stored.
 * @returns The tag, or null for a row typed or imported here.
 */
export function syncTag(source: MerchantInventoryItem['source']): SyncTag | null {
    if (source === 'fastbound') {
        return { label: t('FastBound'), title: t('Kept current from FastBound. Editing this row here takes it over, and FastBound stops updating it.') };
    }

    if (source === 'api') {
        return { label: t('API'), title: t('Written by your own system through the Inventory API, which can write it again.') };
    }

    return null;
}

/**
 * The line under the table: how many rows the store has, and how many of them show when that is fewer.
 *
 * @param total Every row the store has.
 * @param shown The rows on the page.
 * @returns The count.
 */
export function inventoryCount(total: number, shown: number): string {
    if (shown < total) {
        return t('Showing {shown} of {total} items', { shown: shown.toLocaleString('en-US'), total: total.toLocaleString('en-US') });
    }

    return tn('{count} item', '{count} items', total, { count: total.toLocaleString('en-US') });
}

/**
 * How many rows FastBound keeps, counted only when the page holds every row of the store.
 *
 * @param data The inventory page as loaded.
 * @returns The count, or null when the page holds one page of many.
 */
export function managedFastBoundRows(data: { items: MerchantInventoryItem[]; meta: { total: number } }): number | null {
    if (data.items.length < data.meta.total) return null;

    return data.items.filter(item => item.source === 'fastbound').length;
}

/**
 * The PUT body for a row with one cell changed; the loaded row itself is left as it is.
 *
 * @param row The row as loaded.
 * @param field The column the merchant edited.
 * @param value What they entered.
 * @returns Every editable field, the edited one replaced.
 */
export function editedRowBody(row: MerchantInventoryItem, field: string, value: unknown): InventoryUpsertBody {
    const edited = { ...row, [field]: value } as MerchantInventoryItem;

    return {
        stock: Number(edited.stock),
        price: String(edited.price ?? '0'),
        cost_price: edited.cost_price !== null ? String(edited.cost_price) : null,
        sku: edited.sku,
        notes: edited.notes,
    };
}

/**
 * What a refused request says: the backend's message, else its code, else the fallback.
 *
 * @param error What the request threw.
 * @param fallback What to say when the answer carries nothing readable.
 * @returns A sentence for the toast.
 */
export function requestErrorMessage(error: unknown, fallback: string): string {
    return explainFailure(error, fallback);
}

/**
 * What a failed inventory load says.
 *
 * @param error What the load threw.
 * @returns The error's own message, or a plain sentence.
 */
export function loadFailureMessage(error: unknown): string {
    return explainFailure(error, t('Failed to load inventory.'));
}
