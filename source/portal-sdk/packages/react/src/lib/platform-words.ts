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

import type { Platform } from '../../../core/src/index';
import { msg, t, tn } from '../i18n/index';

/** The words that differ by platform, each a whole phrase for the catalog and read through `t()`. */
export type PlatformWords = {
    /** Where the catalog is going, on the last setup screen; takes `{count}`. */
    productsGoing: string;
    /** The link to the platform's own list of products. */
    seeProducts: string;
    /** What to do about an import that crawls. */
    slowAdvice: string;
    /** The button to the platform's payment methods. */
    openPayments: string;
    /** The button to the platform's shipping. */
    openShipping: string;
    /** What FFL Checkout is, to a store without it. */
    checkoutIsSeparate: string;
    /** The sentence at the foot of the list on Home. */
    listNote: string;
    /** What FFL Checkout's list says while no product is marked, and how to mark one. */
    noFirearmsMarked: string;
};

const WOOCOMMERCE: PlatformWords = {
    productsGoing: msg('{count} products are going into your Products list, at your prices. A catalog this size takes a while, and it carries on after you close this page.'),
    seeProducts: msg('See them in Products'),
    slowAdvice: msg('If it stays this slow, ask your host to run WP-Cron every minute.'),
    openPayments: msg('Open Payments'),
    openShipping: msg('Open Shipping'),
    checkoutIsSeparate: msg('FFL Checkout sends each firearm to a licensed dealer. It is a separate plugin.'),
    listNote: msg('This list ticks itself and goes away when everything is done.'),
    noFirearmsMarked: msg('No product needs a dealer yet, so buyers see no picker. Tick Requires FFL transfer on each firearm’s product page, or use Data Feed, which marks them for you.'),
};

const MAGENTO: PlatformWords = {
    productsGoing: msg('{count} products are going into Catalog → Products, at your prices. A catalog this size takes a while, and it carries on after you close this page.'),
    seeProducts: msg('See them in Catalog'),
    slowAdvice: msg('Ask your host to check that Magento’s cron is running.'),
    openPayments: msg('Open Payment Methods'),
    openShipping: msg('Open Shipping Methods'),
    checkoutIsSeparate: msg('FFL Checkout sends each firearm to a licensed dealer. It is a separate extension.'),
    listNote: msg('This list ticks itself and goes away when everything is done.'),
    noFirearmsMarked: msg('No product needs a dealer yet, so buyers see no picker. Turn on Ships to a licensed dealer (FFL) on each firearm’s product page, or use Data Feed, which marks them for you.'),
};

const BIGCOMMERCE: PlatformWords = {
    ...WOOCOMMERCE,
    slowAdvice: msg('Contact us if it stays this slow.'),
    checkoutIsSeparate: msg('FFL Checkout sends each firearm to a licensed dealer. It is a separate app.'),
    listNote: msg('Payments, shipping and going live are in BigCommerce’s own setup.'),
    noFirearmsMarked: msg('No product needs a dealer yet, so buyers see no picker. Add the custom field FFL Required with the value Yes to each firearm, or use Data Feed, which marks them for you.'),
};

/**
 * The words for a platform. A store's own website is never told about a platform's lists, so it reads as the default.
 *
 * @param platform The host's platform.
 * @returns The words.
 */
export function platformWords(platform: Platform): PlatformWords {
    if (platform === 'magento') return MAGENTO;
    if (platform === 'bigcommerce') return BIGCOMMERCE;

    return WOOCOMMERCE;
}

/**
 * What the store has for shipping: zones on WooCommerce, methods on Magento.
 *
 * @param platform The host's platform.
 * @param count How many are set up.
 * @returns The sentence.
 */
export function shippingDetail(platform: Platform, count: number): string {
    if (platform === 'magento') {
        return count > 0 ? tn('{count} shipping method is switched on.', '{count} shipping methods are switched on.', count) : t('No shipping method is switched on yet.');
    }

    return count > 0 ? tn('{count} shipping zone is set up.', '{count} shipping zones are set up.', count) : t('No shipping zone is set up yet.');
}
