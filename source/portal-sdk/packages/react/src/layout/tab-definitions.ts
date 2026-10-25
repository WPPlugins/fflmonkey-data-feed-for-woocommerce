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

import { msg } from '../i18n/index';
import type { PortalLicense } from '../pages/license/api';

/** One nav tab. `end` matches the index route exactly, since "/" prefix-matches everything. */
export type TabDefinition = { to: string; label: string; end?: boolean };

/* No API keys tab in either product: keys are managed in the FFL Monkey account, and the old addresses say so (pages/api-keys/api-keys-moved.tsx). */
const DATA_FEED_TABS: readonly TabDefinition[] = [
    { to: '/', label: msg('Home'), end: true },
    { to: '/data-feed/product-feed', label: msg('Product feed') },
    { to: '/data-feed/distributors', label: msg('Distributors') },
    { to: '/data-feed/pricing-rules', label: msg('Pricing rules') },
    { to: '/data-feed/restrictions', label: msg('Exclusions') },
    { to: '/data-feed/category-mappings', label: msg('Categories mapping') },
    { to: '/data-feed/in-house-inventory', label: msg('In-house inventory') },
    { to: '/data-feed/settings', label: msg('Settings') },
];

const FFL_CHECKOUT_TABS: readonly TabDefinition[] = [
    { to: '/ffl-checkout/transfers', label: msg('Transfers') },
    { to: '/ffl-checkout/contributions', label: msg('Dealer licences') },
    { to: '/ffl-checkout/settings', label: msg('Subscription') },
    { to: '/ffl-checkout/widget-keys', label: msg('Widget keys') },
];

/**
 * The tabs for a product.
 *
 * @param product The licence's product.
 * @param isOwnWebsite Whether the store is its own website, which has no WooCommerce categories to map ours to.
 * @returns FFL Checkout's tabs for `ffl_checkout`, the data feed's for anything else, without Categories mapping for a store's own website.
 */
export function tabsFor(product: PortalLicense['product'], isOwnWebsite = false): readonly TabDefinition[] {
    if (product === 'ffl_checkout') return FFL_CHECKOUT_TABS;

    return isOwnWebsite ? DATA_FEED_TABS.filter(tab => tab.to !== '/data-feed/category-mappings') : DATA_FEED_TABS;
}
