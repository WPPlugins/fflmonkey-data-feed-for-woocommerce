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

import { t } from '../../i18n/index';

import { intervalLabel, type AccountFact } from './account-header-model';
import { formatDate } from './billing-format';
import type { FastBoundSubscription } from './fastbound-billing-api';
import { pastDueLine, priceFor, stoppedLines, type SubscriptionKind } from './fastbound-billing-model';
import type { PlanRowKind } from './leave-box-model';
import { statusPillLabel, statusPillTone, type SubscriptionTone } from './subscription-model';

/** The states with no subscription to show: never subscribed, and ended. */
const OFFERED: ReadonlySet<SubscriptionKind> = new Set(['none', 'ended']);

/**
 * Whether there is no subscription to show: the FastBound tab offers the plan card, and Settings shows nothing.
 *
 * @param kind The add-on's state.
 * @returns True before subscribing and once it ended.
 */
export function isOffered(kind: SubscriptionKind): boolean {
    return OFFERED.has(kind);
}

/**
 * Whether a payment is owed, so Pay now is offered.
 *
 * @param kind The add-on's state.
 * @returns True past due and stopped.
 */
export function isPaymentOwed(kind: SubscriptionKind): boolean {
    return kind === 'past_due' || kind === 'stopped';
}

/**
 * Whether a running subscription is set to end with its period.
 *
 * @param kind The add-on's state.
 * @param subscription The add-on as the backend sent it.
 * @returns True once Cancel has been agreed to and Keep has not.
 */
function isEnding(kind: SubscriptionKind, subscription: FastBoundSubscription): boolean {
    return kind === 'active' && subscription.ends_at !== null;
}

/**
 * The status pill beside FastBound's name.
 *
 * @param kind The add-on's state.
 * @param subscription The add-on as the backend sent it.
 * @returns The word, lower case, and its tone.
 */
export function planStatus(kind: SubscriptionKind, subscription: FastBoundSubscription): { label: string; tone: SubscriptionTone } {
    if (kind === 'free') return { label: t('free access'), tone: 'good' };
    if (kind === 'stopped') return { label: statusPillLabel('unpaid'), tone: statusPillTone('unpaid') };
    if (kind === 'past_due') return { label: statusPillLabel('past_due'), tone: statusPillTone('past_due') };
    if (isEnding(kind, subscription)) return { label: t('canceled'), tone: 'warn' };

    return { label: statusPillLabel('active'), tone: statusPillTone('active') };
}

/**
 * The facts under the header: the plan, its price and the date that matters while it runs; for a free grant, since when.
 *
 * @param kind The add-on's state.
 * @param subscription The add-on as the backend sent it.
 * @returns The facts.
 */
export function planFacts(kind: SubscriptionKind, subscription: FastBoundSubscription): AccountFact[] {
    if (kind === 'free') {
        return subscription.free_granted_at ? [{ label: t('Free access since'), value: formatDate(subscription.free_granted_at) }] : [];
    }

    const { interval } = subscription;

    if (interval === null) return [];

    const facts: AccountFact[] = [
        { label: t('Plan'), value: intervalLabel(interval) ?? interval },
        { label: t('Price'), value: priceFor(subscription.prices, interval) },
    ];

    if (isEnding(kind, subscription)) return [...facts, { label: t('Ends'), value: formatDate(subscription.ends_at as string) }];
    if (kind === 'active' && subscription.renews_at) return [...facts, { label: t('Next charge'), value: formatDate(subscription.renews_at) }];

    return facts;
}

/**
 * What ending FastBound does to this website, to follow "When it ends," or "After that,".
 *
 * @returns The words.
 */
export function whenFastBoundEnds(): string {
    return t('the firearms FastBound keeps in stock on this website go to 0. The connection stays, and subscribing again brings them back.');
}

/**
 * The line under the facts: what an end does, a payment failing and when FastBound stops for it, or FastBound stopped.
 *
 * @param kind The add-on's state.
 * @param subscription The add-on as the backend sent it.
 * @returns The line, or null when the facts say enough.
 */
export function planCallout(kind: SubscriptionKind, subscription: FastBoundSubscription): string | null {
    if (kind === 'stopped') return stoppedLines(subscription).join(' ');
    if (kind === 'past_due') return pastDueCallout(subscription);
    if (isEnding(kind, subscription)) return t('When it ends, {consequence}', { consequence: whenFastBoundEnds() });

    return null;
}

/**
 * Since when the payment fails and the day FastBound stops; the sentence without the first date when it is missing.
 *
 * @param subscription The add-on as the backend sent it, past due.
 * @returns The line.
 */
function pastDueCallout(subscription: FastBoundSubscription): string {
    if (!subscription.past_due_since || !subscription.stops_at) return pastDueLine(subscription);

    return t('payment failing since {date}: FastBound stops on {stopDate} unless it is paid.', {
        date: formatDate(subscription.past_due_since),
        stopDate: formatDate(subscription.stops_at),
    });
}

/**
 * The plan's row in the Cancel box: Cancel while it renews, Keep once it is set to end, as the backend allows.
 *
 * @param subscription The add-on as the backend sent it.
 * @returns The row's kind, or null for none.
 */
export function planRowKind(subscription: FastBoundSubscription): PlanRowKind {
    if (subscription.can_cancel) return 'cancel';
    if (subscription.can_keep) return 'ended';

    return null;
}

/**
 * What cancelling does, beside Cancel FastBound: to the next charge date the facts above give, then what ending does.
 *
 * @returns The sentences.
 */
export function cancelRowText(): string {
    return `${t('It keeps working until the next charge date, and nothing more is charged.')} ${t('After that, {consequence}', { consequence: whenFastBoundEnds() })}`;
}

/**
 * What Keep FastBound does, beside it.
 *
 * @returns The sentence.
 */
export function keepRowText(): string {
    return t('It takes the cancellation back, and FastBound renews as usual.');
}
