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

import type { FastBoundSubscription } from '../settings/fastbound-billing-api';
import { formatDate } from '../settings/billing-format';
import { priceFor, type SubscriptionKind } from '../settings/fastbound-billing-model';
import { t } from '../../i18n/index';

/** Data Feed's warning strip for a payment that stops FastBound: its icon, what is wrong, and what follows. */
export type PaymentStrip = { icon: 'clock' | 'lock'; title: string; words: string };

/**
 * The quiet line at the top of the tab while FastBound runs: the plan and its next date, or that it is free.
 *
 * @param kind The add-on's state.
 * @param subscription The add-on as the backend sent it.
 * @returns The line, or null while a payment is owed, when the strip stands in its place.
 */
export function planLine(kind: SubscriptionKind, subscription: FastBoundSubscription): string | null {
    if (kind === 'free') {
        return subscription.free_granted_at
            ? t('FastBound: included free on this website since {date}.', { date: formatDate(subscription.free_granted_at) })
            : t('FastBound: included free on this website.');
    }

    if (kind !== 'active') return null;

    const price = priceFor(subscription.prices, subscription.interval ?? 'month');

    if (subscription.ends_at) return t('FastBound: {price}, canceled, ends {date}.', { price, date: formatDate(subscription.ends_at) });
    if (subscription.renews_at) return t('FastBound: {price}, renews {date}.', { price, date: formatDate(subscription.renews_at) });

    return t('FastBound: {price}.', { price });
}

/**
 * Whether the quiet line leads to Settings: while there is a plan to manage, not for a free grant.
 *
 * @param kind The add-on's state.
 * @returns True for a paid plan that runs.
 */
export function isManaged(kind: SubscriptionKind): boolean {
    return kind === 'active';
}

/**
 * The strip in the quiet line's place while a payment is owed: it failed and when FastBound stops, or FastBound stopped.
 *
 * @param kind The add-on's state.
 * @param subscription The add-on as the backend sent it.
 * @returns The strip, or null while nothing is owed.
 */
export function paymentStrip(kind: SubscriptionKind, subscription: FastBoundSubscription): PaymentStrip | null {
    if (kind === 'past_due') {
        return {
            icon: 'clock',
            title: t('A FastBound payment failed.'),
            words: subscription.stops_at
                ? t('FastBound stops on {date} unless it is paid, and the firearms it keeps then go to 0 in stock.', { date: formatDate(subscription.stops_at) })
                : t('Pay it to keep FastBound running.'),
        };
    }

    if (kind !== 'stopped') return null;

    const zero = t('The firearms it keeps are at 0 in stock on this website until it is paid.');

    return {
        icon: 'lock',
        title: t('FastBound is stopped because a payment is owed.'),
        words: subscription.cancels_at
            ? `${zero} ${t('If it is not paid by {date}, FastBound is canceled for good.', { date: formatDate(subscription.cancels_at) })}`
            : zero,
    };
}
