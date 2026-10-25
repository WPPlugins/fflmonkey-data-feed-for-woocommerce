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

import type { PortalCancelResult, PortalSubscription } from './billing-api';
import { formatDate } from './billing-format';

/** Billing states with a subscription running at Stripe, which cancelling would end. */
export const CANCELLABLE: ReadonlySet<string> = new Set(['active', 'trialing', 'past_due', 'unpaid', 'paused']);

/** The two fields that say whether a plan is set to end. */
type EndingFields = Pick<PortalSubscription, 'billing_status' | 'ends_at'>;

/**
 * Whether a screen offers Cancel in this billing state: never with no plan, once cancelled, or while nothing runs at
 * Stripe (`incomplete`, `incomplete_expired`).
 *
 * @param billingStatus The Stripe billing status, or null with no subscription.
 * @returns True while a trial or a paid subscription runs.
 */
export function canCancel(billingStatus: string | null): boolean {
    return billingStatus !== null && CANCELLABLE.has(billingStatus);
}

/**
 * When a plan cancelled for the end of its period stops. Billing still answers `active` until then.
 *
 * @param subscription The licence's subscription.
 * @returns The end date, or null while it renews, once it has ended, or with no plan.
 */
export function plannedEnd(subscription: EndingFields): string | null {
    if (!subscription.ends_at || subscription.billing_status === null || subscription.billing_status === 'canceled') {
        return null;
    }

    return subscription.ends_at;
}

/**
 * The words for a plan set to end, the same on every screen.
 *
 * @param subscription The licence's subscription.
 * @returns "cancelled, ends {date}", or null when the plan is not set to end.
 */
export function plannedEndPart(subscription: EndingFields): string | null {
    const endsAt = plannedEnd(subscription);

    return endsAt === null ? null : t('cancelled, ends {date}', { date: formatDate(endsAt) });
}

/**
 * Whether a screen offers Cancel for this subscription: while a trial or a paid subscription runs, and not once it is
 * already set to end.
 *
 * @param subscription The licence's subscription.
 * @returns True while there is a running plan that renews.
 */
export function canCancelPlan(subscription: EndingFields): boolean {
    return canCancel(subscription.billing_status) && plannedEnd(subscription) === null;
}

/**
 * The note for a cancel that ended no plan, by the server's `reason`. A reason this screen does not know is read from
 * `cancelled`, so it never reads as a cancellation that did not happen.
 *
 * @param result What the cancel answered.
 * @returns The sentence, or null when a plan was cancelled (`ended_now`, `ends_at_period_end`).
 */
export function noPlanEndedNote(result: Pick<PortalCancelResult, 'reason' | 'cancelled'>): string | null {
    switch (result.reason) {
        case 'never_started':
            return t('Checkout discarded. Nothing was charged.');
        case 'already_cancelled':
            return t('This plan was already cancelled.');
        case 'checkout_completed':
            return t('Payment arrived first, so nothing was cancelled.');
        case 'checkout_still_open':
            return t('A newer checkout is still open.');
        case 'ended_now':
        case 'ends_at_period_end':
            return null;
        default:
            return result.cancelled ? null : t('Nothing was cancelled.');
    }
}

/**
 * What cancelling does, a line each: a trial ends at once; a paid period runs to its end, dated when billing says when,
 * and then the store loses what its product gives it.
 *
 * @param subscription The licence's subscription.
 * @param consequence What ending the plan does to this store, as whenItEnds() words it.
 * @returns The lines.
 */
export function cancelLines(subscription: Pick<PortalSubscription, 'billing_status' | 'current_period_end'>, consequence: string): string[] {
    if (subscription.billing_status === 'trialing') {
        return [t('Your trial ends now and nothing is charged: {consequence}', { consequence })];
    }

    if (!subscription.current_period_end) {
        return [t('It runs until the end of the period you paid for, and then {consequence}', { consequence })];
    }

    return [
        t('It keeps working until {date}, and nothing more is charged.', { date: formatDate(subscription.current_period_end) }),
        t('After that, {consequence}', { consequence }),
    ];
}
