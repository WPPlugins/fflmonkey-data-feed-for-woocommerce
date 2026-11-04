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
import { msg, t } from '../i18n/index';
import type { PortalLicense } from '../pages/license/api';
import { routeIdForPath } from '../lib/tab-sync';

/** The step that points at the platform's own products menu, outside the screens. */
export const PRODUCTS_STEP = 'products';

/** One stop on the tour: the thing it points at, by key, and what it says. */
export type TourStep = { key: string; title: string; text: string };

const DATA_FEED_STEPS: readonly TourStep[] = [
    { key: routeIdForPath('/'), title: msg('Home'), text: msg('Your website at a glance: how the import is going, what still needs you, and your sales.') },
    { key: routeIdForPath('/data-feed/product-feed'), title: msg('Product feed'), text: msg('Everything your distributors offer, at your prices. Products go onto your website by themselves; you do not add them one by one.') },
    { key: routeIdForPath('/data-feed/distributors'), title: msg('Distributors'), text: msg('Who you buy from. Your website only sells what the distributors you connect here have in stock.') },
    { key: routeIdForPath('/data-feed/pricing-rules'), title: msg('Pricing rules'), text: msg('Your markup. Change it and the prices on your website follow by themselves.') },
    { key: routeIdForPath('/data-feed/restrictions'), title: msg('Exclusions'), text: msg('What you do not want to sell: a brand, a category or a single product.') },
    { key: routeIdForPath('/data-feed/category-mappings'), title: msg('Categories mapping'), text: msg('Where products go in your website’s menu.') },
];

const CHECKOUT_STEPS: readonly TourStep[] = [
    { key: 'transfers', title: msg('Transfers'), text: msg('Each firearm order and its dealer: who answered, what shipped.') },
    { key: 'collection', title: msg('Your FFL'), text: msg('Your own licence, and whether buyers can collect at your shop.') },
    { key: 'appearance', title: msg('Appearance'), text: msg('The words and the colour of the dealer picker at checkout.') },
    { key: 'licences', title: msg('Dealer licences'), text: msg('Dealer licences buyers uploaded at checkout, and what became of them.') },
    { key: 'account', title: msg('Account'), text: msg('Your subscription and your connection.') },
];

/** Where each platform keeps a store's products, for Data Feed's last step. */
const PRODUCTS_LIVE_HERE: Record<'woocommerce' | 'magento' | 'bigcommerce', string> = {
    woocommerce: msg('In WooCommerce’s normal Products list, like any other product. Orders arrive in WooCommerce as usual.'),
    magento: msg('In Magento’s normal Catalog list, like any other product. Orders arrive in Magento as usual.'),
    bigcommerce: msg('In BigCommerce’s normal Products list, like any other product. Orders arrive in BigCommerce as usual.'),
};

/** How each platform marks a product as needing a dealer, for FFL Checkout's last step. */
const MARK_YOUR_FIREARMS: Record<'woocommerce' | 'magento' | 'bigcommerce', string> = {
    woocommerce: msg('A product needs a dealer once it is marked. Tick Requires FFL transfer on each firearm’s product page, or use Data Feed, which marks them for you.'),
    magento: msg('A product needs a dealer once it is marked. Turn on Ships to a licensed dealer (FFL) on each firearm’s product page, or use Data Feed, which marks them for you.'),
    bigcommerce: msg('A product needs a dealer once it is marked. Add the custom field FFL Required with the value Yes to each firearm, or use Data Feed, which marks them for you.'),
};

/**
 * Magento keeps the picker's words in its own configuration, behind a link named for them.
 *
 * @param step The stop.
 * @param platform The host's platform.
 * @returns The stop's title on this platform.
 */
function titleOn(step: TourStep, platform: Platform): string {
    return step.key === 'appearance' && platform === 'magento' ? t('Wording, colour and emails') : t(step.title);
}

/**
 * The tour for a product on a platform, in the merchant's language; a stop whose target is not on the page is left out when it runs.
 *
 * @param product The licence's product.
 * @param platform The host's platform.
 * @returns The stops, ending on the platform's own products menu.
 */
export function tourSteps(product: PortalLicense['product'], platform: Platform): TourStep[] {
    const place = platform === 'magento' || platform === 'bigcommerce' ? platform : 'woocommerce';
    const steps = product === 'ffl_checkout' ? CHECKOUT_STEPS : DATA_FEED_STEPS;
    const last: TourStep = product === 'ffl_checkout'
        ? { key: PRODUCTS_STEP, title: t('Mark your firearms here'), text: t(MARK_YOUR_FIREARMS[place]) }
        : { key: PRODUCTS_STEP, title: t('Your products live here'), text: t(PRODUCTS_LIVE_HERE[place]) };

    return [...steps.map(step => ({ key: step.key, title: titleOn(step, platform), text: t(step.text) })), last];
}

/** Where the ring and the card sit, in the window's coordinates. */
export type TourPlacement = {
    ring: { top: number; left: number; width: number; height: number };
    card: { top: number; left: number };
};

/** How wide the card is, with the gap kept to the window's edge. */
const CARD_ROOM = 330;

/**
 * The ring around a target and the card beside it: under a tab, to the right of a menu item.
 *
 * @param target Where the target is.
 * @param isSideways Whether the card goes beside the target, for the platform's own menu.
 * @param windowWidth How wide the window is.
 * @returns Where each sits.
 */
export function tourPlacement(target: Pick<DOMRect, 'top' | 'left' | 'right' | 'bottom' | 'width' | 'height'>, isSideways: boolean, windowWidth: number): TourPlacement {
    return {
        ring: { top: target.top - 3, left: target.left - 3, width: target.width + 6, height: target.height + 6 },
        card: isSideways
            ? { top: target.top - 6, left: target.right + 14 }
            : { top: target.bottom + 12, left: Math.max(8, Math.min(target.left, windowWidth - CARD_ROOM)) },
    };
}
