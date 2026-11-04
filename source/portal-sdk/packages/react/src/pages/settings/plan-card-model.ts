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
import { t } from '../../i18n/index';
import type { ConfirmOptions } from '../../shared/confirm-dialog';

import type { PortalCancelResult, PortalSubscription } from './billing-api';
import { abandonedCheckoutLine, formatDate, isAbandonedCheckout, pricePerInterval, statusLabel, whenItEnds } from './billing-format';
import { productName } from './account-header-model';
import { cancelLines, noPlanEndedNote, plannedEndPart } from './cancel-model';
import { freeAccessEnd, isFreeAccess } from './free-access-model';

export { CANCELLABLE } from './cancel-model';

export type PlanTone = 'neutral' | 'good' | 'warn' | 'bad';

/**
 * The plan pill's text; no billing row, or a checkout started and not finished, reads as not subscribed, as on the
 * account's Billing page.
 *
 * @param status The Stripe billing status, or null with no subscription.
 * @returns The label.
 */
export function planStatusLabel(status: string | null): string {
    return status === null || isAbandonedCheckout(status) ? t('Not subscribed') : statusLabel(status);
}

/**
 * The plan pill's colour.
 *
 * @param status The Stripe billing status, or null with no subscription.
 * @returns The tone the pill's class name carries.
 */
export function planTone(status: string | null): PlanTone {
    if (status === null || isAbandonedCheckout(status)) return 'neutral';
    if (status === 'active' || status === 'trialing') return 'good';
    if (status === 'paused') return 'warn';

    return status === 'canceled' ? 'neutral' : 'bad';
}

/**
 * The plan pill: free access for an active licence with no subscription, otherwise the billing status.
 *
 * @param subscription The licence's subscription.
 * @returns The pill's text and its tone.
 */
export function planPill(subscription: PortalSubscription): { label: string; tone: PlanTone } {
    if (isFreeAccess(subscription)) return { label: t('Free access'), tone: 'good' };

    return { label: planStatusLabel(subscription.billing_status), tone: planTone(subscription.billing_status) };
}

/**
 * One sentence for where the plan stands.
 *
 * @param subscription The licence's subscription.
 * @param arePlansConfigured Whether there is a plan to subscribe to at all.
 * @returns The sentence beside the pill.
 */
export function planLine(subscription: PortalSubscription, arePlansConfigured: boolean): string {
    const price = subscription.plan ? pricePerInterval(subscription.plan.amount_cents, subscription.plan.interval) : null;
    const priced = (rest: string) => (price ? `${price} · ${rest}` : rest);

    if (isFreeAccess(subscription)) return noSubscriptionLine(subscription, arePlansConfigured);

    const endingPart = plannedEndPart(subscription);

    if (endingPart !== null) return priced(endingPart);

    switch (subscription.billing_status) {
        case null:
            return noSubscriptionLine(subscription, arePlansConfigured);
        case 'incomplete':
        case 'incomplete_expired':
            return abandonedCheckoutLine();
        case 'trialing':
            return priced(subscription.trial_ends_at
                ? t('trial ends {date}', { date: formatDate(subscription.trial_ends_at) })
                : t('on trial'));
        case 'active':
            return priced(subscription.current_period_end
                ? t('renews {date}', { date: formatDate(subscription.current_period_end) })
                : t('active'));
        case 'past_due':
        case 'unpaid':
            return priced(subscription.past_due_since
                ? t('since {date}', { date: formatDate(subscription.past_due_since) })
                : t('payment failing'));
        case 'canceled':
            // `canceled` arrives once the plan has ended; only a past period end is when.
            return subscription.current_period_end && Date.parse(subscription.current_period_end) <= Date.now()
                ? t('Ended {date}.', { date: formatDate(subscription.current_period_end) })
                : t('Cancelled.');
        default:
            return price ?? '';
    }
}

/**
 * The sentence for a licence with no subscription: free during the beta while nothing is on sale; on free access, until
 * when.
 *
 * @param subscription The licence's subscription, with no billing row or on free access.
 * @param arePlansConfigured Whether there is a plan to subscribe to at all.
 * @returns The sentence, empty when there is nothing to say.
 */
function noSubscriptionLine(subscription: PortalSubscription, arePlansConfigured: boolean): string {
    if (!arePlansConfigured) return t('Free during the beta. There is no plan to subscribe to yet.');

    const endsAt = freeAccessEnd(subscription);

    return endsAt === null ? '' : t('until {date}', { date: formatDate(endsAt) });
}

/**
 * The note after cancelling, worded from the server's `reason`.
 *
 * @param result What the cancel answered.
 * @returns One sentence saying when it ends, or why nothing ended.
 */
export function planCancelledNote(result: Pick<PortalCancelResult, 'reason' | 'ends_at' | 'cancelled'>): string {
    const noPlanEnded = noPlanEndedNote(result);

    if (noPlanEnded !== null) return noPlanEnded;

    if (result.reason === 'ended_now' || !result.ends_at) return t('Cancelled. Nothing more will be charged.');

    return t('Cancelled. It runs until {date}.', { date: formatDate(result.ends_at) });
}

/**
 * The question asked before cancelling, in the product's own terms: a trial ends now; a paid plan keeps working to the
 * end of its period, then the store loses what its product gives it.
 *
 * @param subscription The licence's subscription.
 * @param isOwnWebsite Whether the store is its own website, which loses its API keys rather than its plugin's work.
 * @param platform The platform whose admin shows the screens.
 * @returns The confirmation to ask.
 */
export function cancelPlanQuestion(subscription: PortalSubscription, isOwnWebsite = false, platform: PortalHost['platform'] = 'woocommerce'): ConfirmOptions {
    const consequence = whenItEnds(subscription.product, isOwnWebsite, platform);

    if (subscription.billing_status === 'trialing') {
        return {
            title: t('End your trial now?'),
            body: t('Your trial ends now and nothing is charged: {consequence}', { consequence }),
            confirmLabel: t('End trial'),
            cancelLabel: t('Keep my trial'),
            destructive: true,
        };
    }

    return {
        title: t('Cancel your {product} subscription?', { product: productName(subscription.product) }),
        lines: cancelLines(subscription, consequence),
        confirmLabel: t('Cancel subscription'),
        cancelLabel: t('Keep my subscription'),
        destructive: true,
    };
}
