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

import type { Platform, StoreReadiness } from '../../../../core/src/index';
import { t, tn } from '../../i18n/index';
import { importPercent, importSentence, type ImportFigure } from '../../lib/import-figure';
import { platformWords, shippingDetail } from '../../lib/platform-words';
import type { ReadyLink, ReadyRow } from '../../shared/ready-list-view';

/** What the list on Home is built from. */
export type ReadyRowsInput = {
    importing: ImportFigure;
    readiness: StoreReadiness | null;
    platform: Platform;
    slowNote: string | null;
};

/**
 * The list on Home: products, then whatever else the store says about itself. A fact it did not send has no row.
 *
 * @param input The import's figure, the store's facts, the platform and the note on a slow import.
 * @returns The rows, in the order a store gets ready.
 */
export function readyRows(input: ReadyRowsInput): ReadyRow[] {
    const { readiness, platform } = input;
    const rows = [productsRow(input)];

    if (readiness?.payments) rows.push(paymentsRow(readiness.payments, platform));
    if (readiness?.shipping) rows.push(shippingRow(readiness.shipping, platform));
    if (readiness?.ffl_checkout) rows.push(checkoutRow(readiness.ffl_checkout, platform));
    if (readiness?.coming_soon) rows.push(openStoreRow(readiness.coming_soon));

    return rows;
}

/**
 * Whether the list has anything to say: more than the products, which the one line says as well, and something still open.
 *
 * @param rows The rows.
 * @returns True when the list shows.
 */
export function isReadyListDue(rows: readonly ReadyRow[]): boolean {
    return rows.length > 1 && rows.some(row => row.state !== 'done');
}

/**
 * Products: how far they got, with nothing to do.
 *
 * @param input The list's input.
 * @returns The row.
 */
function productsRow({ importing, readiness, platform, slowNote }: ReadyRowsInput): ReadyRow {
    const link = readiness?.products_url ? { url: readiness.products_url, label: t(platformWords(platform).seeProducts) } : null;

    if (importing.isFinished) {
        return { key: 'products', title: t('Products'), detail: t('{count} are on your website.', { count: (importing.inStore ?? 0).toLocaleString('en-US') }), state: 'done', link };
    }

    if (importing.isHeld) {
        return { key: 'products', title: t('Products'), detail: importSentence(importing), state: 'running', link, progress: importPercent(importing) };
    }

    return {
        key: 'products',
        title: t('Products are arriving'),
        detail: `${importSentence(importing)} ${t('Nothing to do here.')}`,
        state: 'running',
        link,
        progress: importPercent(importing),
        note: slowNote,
    };
}

/**
 * Take payments.
 *
 * @param payments What the store says.
 * @param platform The host's platform.
 * @returns The row.
 */
function paymentsRow(payments: NonNullable<StoreReadiness['payments']>, platform: Platform): ReadyRow {
    const link: ReadyLink = { url: payments.url, label: t(platformWords(platform).openPayments) };

    return payments.enabled > 0
        ? { key: 'payments', title: t('Take payments'), detail: tn('{count} payment method is switched on.', '{count} payment methods are switched on.', payments.enabled), state: 'done', link }
        : { key: 'payments', title: t('Take payments'), detail: t('No payment method is switched on yet.'), state: 'open', link };
}

/**
 * Shipping.
 *
 * @param shipping What the store says.
 * @param platform The host's platform.
 * @returns The row.
 */
function shippingRow(shipping: NonNullable<StoreReadiness['shipping']>, platform: Platform): ReadyRow {
    return {
        key: 'shipping',
        title: t('Shipping'),
        detail: shippingDetail(platform, shipping.count),
        state: shipping.count > 0 ? 'done' : 'open',
        link: { url: shipping.url, label: t(platformWords(platform).openShipping) },
    };
}

/**
 * Firearm checkout: FFL Checkout, connected, installed, or not there.
 *
 * @param checkout What the store says.
 * @param platform The host's platform.
 * @returns The row.
 */
function checkoutRow(checkout: NonNullable<StoreReadiness['ffl_checkout']>, platform: Platform): ReadyRow {
    if (checkout.is_connected) {
        return { key: 'checkout', title: t('Firearm checkout'), detail: t('FFL Checkout is connected.'), state: 'done', link: null };
    }

    if (checkout.is_installed) {
        return { key: 'checkout', title: t('Firearm checkout'), detail: t('FFL Checkout is installed but not set up yet.'), state: 'open', link: { url: checkout.url, label: t('Open FFL Checkout') } };
    }

    return { key: 'checkout', title: t('Firearm checkout'), detail: t(platformWords(platform).checkoutIsSeparate), state: 'open', link: { url: checkout.url, label: t('Add FFL Checkout') } };
}

/**
 * Open your website: WooCommerce's Coming soon.
 *
 * @param comingSoon What the store says.
 * @returns The row.
 */
function openStoreRow(comingSoon: NonNullable<StoreReadiness['coming_soon']>): ReadyRow {
    const link: ReadyLink = { url: comingSoon.url, label: t('Open site visibility') };

    return comingSoon.is_on
        ? { key: 'open-store', title: t('Open your website'), detail: t('Your website shows Coming soon, so only you can see it.'), state: 'open', link }
        : { key: 'open-store', title: t('Open your website'), detail: t('Your website is open to buyers.'), state: 'done', link };
}
