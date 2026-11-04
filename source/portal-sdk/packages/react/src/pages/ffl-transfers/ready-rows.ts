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
import { platformWords } from '../../lib/platform-words';
import type { ReadyRow } from '../../shared/ready-list-view';

/**
 * What stands between FFL Checkout and a store's first firearm order. A fact the store did not send has no row.
 *
 * @param readiness What the store says.
 * @param platform The host's platform.
 * @returns The rows.
 */
export function firstOrderRows(readiness: StoreReadiness, platform: Platform): ReadyRow[] {
    const rows: ReadyRow[] = [];

    if (readiness.picker_is_live !== undefined) rows.push(pickerRow(readiness.picker_is_live));
    if (readiness.dealer_products !== undefined) rows.push(firearmsRow(readiness.dealer_products, readiness.products_url ?? null, platform));
    if (readiness.shipping) rows.push(shippingRow(readiness.shipping, platform));

    return rows;
}

/**
 * The dealer picker: what the store's notices say about it is not repeated here.
 *
 * @param isLive Whether a buyer can be shown it.
 * @returns The row.
 */
function pickerRow(isLive: boolean): ReadyRow {
    return {
        key: 'picker',
        title: t('Dealer picker'),
        detail: isLive ? t('It is switched on at your checkout.') : t('It is not showing at your checkout yet. The notice above says why.'),
        state: isLive ? 'done' : 'open',
        link: null,
    };
}

/**
 * Whether any product is marked as needing a dealer, since a store with none shows buyers no picker.
 *
 * @param count The products marked.
 * @param productsUrl The platform's own list of products, or null.
 * @param platform The host's platform.
 * @returns The row.
 */
function firearmsRow(count: number, productsUrl: string | null, platform: Platform): ReadyRow {
    if (count > 0) {
        return { key: 'firearms', title: t('Your firearms'), detail: tn('{count} product needs a dealer.', '{count} products need a dealer.', count, { count: count.toLocaleString('en-US') }), state: 'done', link: null };
    }

    return {
        key: 'firearms',
        title: t('Mark your firearms'),
        detail: t(platformWords(platform).noFirearmsMarked),
        state: 'open',
        link: productsUrl === null ? null : { url: productsUrl, label: t('Open Products') },
    };
}

/**
 * Whether the store can ship an order at all.
 *
 * @param shipping What the store says.
 * @param platform The host's platform.
 * @returns The row.
 */
function shippingRow(shipping: NonNullable<StoreReadiness['shipping']>, platform: Platform): ReadyRow {
    return shipping.count > 0
        ? { key: 'shipping', title: t('Shipping'), detail: t('Your website can ship orders.'), state: 'done', link: null }
        : { key: 'shipping', title: t('Shipping'), detail: t('Your website cannot ship orders yet.'), state: 'open', link: { url: shipping.url, label: t(platformWords(platform).openShipping) } };
}
