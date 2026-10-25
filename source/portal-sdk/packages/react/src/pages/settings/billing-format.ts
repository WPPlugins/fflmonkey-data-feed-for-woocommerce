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

import type { PortalHost } from '../../../../core/src/index';
import { dateLocale, msg, t } from '../../i18n/index';

/** The Stripe billing statuses of a checkout started and never paid: nothing is subscribed. */
const ABANDONED_CHECKOUT = new Set(['incomplete', 'incomplete_expired']);

/** Each Stripe billing status, in the merchant's words; an abandoned checkout reads as not subscribed instead. */
export const STATUS_LABEL: Record<string, string> = {
    trialing: msg('trial'),
    active: msg('active'),
    past_due: msg('past due'),
    unpaid: msg('unpaid'),
    canceled: msg('canceled'),
    paused: msg('awaiting card confirmation'),
};

/**
 * Whether a billing status is a checkout started and not finished, which subscribes nothing.
 *
 * @param status The Stripe billing status, or null with no subscription.
 * @returns True for `incomplete` and `incomplete_expired`.
 */
export function isAbandonedCheckout(status: string | null | undefined): boolean {
    return ABANDONED_CHECKOUT.has(status ?? '');
}

/**
 * The sentence that says a checkout was started and not finished.
 *
 * @returns The sentence.
 */
export function abandonedCheckoutLine(): string {
    return t('A checkout was started and not finished.');
}

/**
 * A Stripe billing status in the merchant's words; one with no label reads as sent.
 *
 * @param status The Stripe billing status.
 * @returns The label.
 */
export function statusLabel(status: string | undefined): string {
    const label = STATUS_LABEL[status ?? ''];

    return label === undefined ? String(status) : t(label);
}

/**
 * Formats whole cents as dollars; no float ever holds the amount.
 *
 * @param cents The amount in whole cents.
 * @returns The amount as "$1,234.56".
 */
export function money(cents: number): string {
    const whole = Math.trunc(cents / 100);
    const minor = String(cents % 100).padStart(2, '0');

    return `$${whole.toLocaleString('en-US')}.${minor}`;
}

/**
 * A price for its billing interval.
 *
 * @param cents The amount in whole cents.
 * @param interval The Stripe interval, such as `month`.
 * @returns The price as "$17.99 a month".
 */
export function pricePerInterval(cents: number, interval: string): string {
    const price = money(cents);

    if (interval === 'month') return t('{price} a month', { price });
    if (interval === 'year') return t('{price} a year', { price });

    return t('{price} a {interval}', { price, interval });
}

/**
 * A price for its billing interval, in short.
 *
 * @param cents The amount in whole cents.
 * @param interval The Stripe interval, such as `month`.
 * @returns The price as "$17.99/month".
 */
export function shortPricePerInterval(cents: number, interval: string): string {
    const price = money(cents);

    if (interval === 'month') return t('{price}/month', { price });
    if (interval === 'year') return t('{price}/year', { price });

    return `${price}/${interval}`;
}

/**
 * Formats an ISO timestamp as a short US date.
 *
 * @param iso The timestamp as the API sends it.
 * @returns The date as "Sep 18, 2026".
 */
export function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(dateLocale('en-US'), {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

/**
 * What ending the subscription does to the store, in that product's terms.
 *
 * @param product The licence's product; anything but `ffl_checkout` reads as Data Feed.
 * @param isOwnWebsite Whether the store is its own website, reached through the API with no plugin.
 * @param platform The platform whose admin shows the screens, which names where the settings stay and what happens to the products.
 * @returns The sentence that follows "when it ends".
 */
export function whenItEnds(product: string, isOwnWebsite = false, platform: PortalHost['platform'] = 'woocommerce'): string {
    if (isOwnWebsite) {
        return product === 'ffl_checkout'
            ? t("your website's API keys are refused, so buyers cannot search for a dealer at checkout and orders cannot be reported. Re-subscribing turns both back on.")
            : t("your website's API keys are refused, so it can no longer read your products and prices or change your in-house stock. Nothing is deleted, and re-subscribing turns them back on.");
    }

    if (platform === 'magento') {
        return product === 'ffl_checkout'
            ? t('buyers cannot search for a dealer at checkout, and order reporting is paused. Your settings stay in Magento, and re-subscribing turns both back on.')
            : t('products synced by this module are disabled and disappear from your storefront. Products you created yourself are not touched, and re-subscribing puts ours back.');
    }

    return product === 'ffl_checkout'
        ? t('buyers cannot search for a dealer at checkout, and order reporting is paused. Your settings stay in WordPress, and re-subscribing turns both back on.')
        : t('products synced by this plugin are set to draft and disappear from your storefront. Products you created yourself are not touched, and re-subscribing puts ours back.');
}
