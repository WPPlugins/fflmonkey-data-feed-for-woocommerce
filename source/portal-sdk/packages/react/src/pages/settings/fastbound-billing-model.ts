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

import type { ConfirmOptions } from '../../shared/confirm-options';
import { formatDate, money } from './billing-format';
import type { FastBoundInterval, FastBoundSubscription } from './fastbound-billing-api';
import { t } from '../../i18n/index';

/** Which of the add-on's subscription states applies. `stopped` is a payment still owed past the day FastBound stops. */
export type SubscriptionKind = 'free' | 'active' | 'past_due' | 'stopped' | 'ended' | 'none';

/**
 * The page's state for a subscription: a free grant first, then its status, a failing payment reading as stopped once the
 * licence no longer holds FastBound; a status this copy does not know reads as active while the licence holds
 * FastBound, and as not subscribed otherwise.
 *
 * @param subscription The add-on as the backend sent it.
 * @returns The state.
 */
export function subscriptionKind(subscription: FastBoundSubscription): SubscriptionKind {
    if (subscription.free) return 'free';

    switch (subscription.status) {
        case 'active':
            return 'active';
        case 'past_due':
            return subscription.entitled ? 'past_due' : 'stopped';
        case 'unpaid':
            return 'stopped';
        case 'ended':
            return 'ended';
        case 'none':
            return 'none';
        default:
            return subscription.entitled ? 'active' : 'none';
    }
}

/**
 * Whether the licence holds FastBound and owes nothing for it: what a payment made in Stripe's tab leads to.
 *
 * @param subscription The add-on as the backend sent it.
 * @returns True once paid up, or given free.
 */
export function isPaidUp(subscription: FastBoundSubscription): boolean {
    return subscription.entitled && subscription.status !== 'past_due' && subscription.status !== 'unpaid';
}

/**
 * A decimal string's whole cents, read without a float.
 *
 * @param amount The amount as the backend sends it, such as "10.00".
 * @returns The cents, or null when it is not an amount.
 */
function centsOf(amount: string): number | null {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(amount.trim());

    if (!match) return null;

    return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

/**
 * A decimal string in dollars.
 *
 * @param amount The amount as the backend sends it.
 * @returns "$10.00", or the amount after a dollar sign as sent when it cannot be read.
 */
export function dollars(amount: string): string {
    const cents = centsOf(amount);

    return cents === null ? `$${amount}` : money(cents);
}

/**
 * The add-on's price for an interval.
 *
 * @param prices The prices by interval.
 * @param interval The interval.
 * @returns "$10.00 a month" or "$100.00 a year".
 */
export function priceFor(prices: FastBoundSubscription['prices'], interval: FastBoundInterval): string {
    const price = dollars(prices[interval]);

    return interval === 'year' ? t('{price} a year', { price }) : t('{price} a month', { price });
}

/**
 * What paying yearly saves over twelve monthly payments.
 *
 * @param prices The prices by interval.
 * @returns "$20.00", or null when it saves nothing or a price cannot be read.
 */
export function yearlySaving(prices: FastBoundSubscription['prices']): string | null {
    const monthly = centsOf(prices.month);
    const yearly = centsOf(prices.year);

    if (monthly === null || yearly === null || monthly * 12 <= yearly) return null;

    return money(monthly * 12 - yearly);
}

/**
 * A failed payment, and when FastBound stops for it.
 *
 * @param subscription The add-on as the backend sent it.
 * @returns The sentence.
 */
export function pastDueLine(subscription: FastBoundSubscription): string {
    return subscription.stops_at
        ? t('A FastBound payment failed. FastBound stops on {date} unless it is paid.', { date: formatDate(subscription.stops_at) })
        : t('A FastBound payment failed. Pay it to keep FastBound running.');
}

/**
 * FastBound stopped for a payment owed: its stock at 0 until paid, and when it is canceled for good.
 *
 * @param subscription The add-on as the backend sent it.
 * @returns One sentence, or two when the backend sent the day it is canceled.
 */
export function stoppedLines(subscription: FastBoundSubscription): string[] {
    const stopped = t('FastBound is stopped because a payment is owed. The firearms it keeps are at 0 in stock on this website until it is paid.');

    return subscription.cancels_at
        ? [stopped, t('If it is not paid by {date}, FastBound is canceled for good.', { date: formatDate(subscription.cancels_at) })]
        : [stopped];
}

/**
 * What Cancel asks before it cancels: that FastBound runs to the end of the period paid, and what stopping does.
 *
 * @param subscription The add-on as the backend sent it.
 * @returns The question.
 */
export function cancelQuestion(subscription: FastBoundSubscription): ConfirmOptions {
    return {
        title: t('Cancel FastBound?'),
        body: subscription.renews_at
            ? t('FastBound keeps running until {date}. Then it stops, and the firearms it keeps in stock on this website go to 0.', { date: formatDate(subscription.renews_at) })
            : t('FastBound keeps running until the end of the period paid. Then it stops, and the firearms it keeps in stock on this website go to 0.'),
        confirmLabel: t('Cancel FastBound'),
        cancelLabel: t('Keep FastBound'),
        destructive: true,
    };
}

/**
 * What a cancel that worked says.
 *
 * @param subscription The add-on as the cancel answered it.
 * @returns The sentence.
 */
export function canceledNote(subscription: FastBoundSubscription): string {
    return subscription.ends_at
        ? t('Canceled. FastBound ends on {date}.', { date: formatDate(subscription.ends_at) })
        : t('Canceled. FastBound ends with the period paid.');
}
