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

import { t, tn } from '../../i18n/index';
import { capitalise } from '../../lib/capitalise';

import type { BillingPlanOption, PortalSubscription } from './billing-api';
import { abandonedCheckoutLine, formatDate, isAbandonedCheckout, money, pricePerInterval, shortPricePerInterval } from './billing-format';
import { plannedEnd } from './cancel-model';
import { freeAccessEnd, isFreeAccess } from './free-access-model';
import { statusPillLabel, statusPillTone, type SubscriptionTone } from './subscription-model';

/** One fact in the strip under the plan's header. */
export type AccountFact = { label: string; value: string };

/** One plan the merchant can choose before subscribing, in the words the list shows. */
export type PlanChoice = { slug: string; name: string; price: string; extras: string[] };

/**
 * The product's name, which is not translated.
 *
 * @param product The licence's product.
 * @returns "FFL Checkout" or "Data Feed".
 */
export function productName(product: string): string {
    return product === 'ffl_checkout' ? 'FFL Checkout' : 'Data Feed';
}

/**
 * The billing interval in a word.
 *
 * @param interval The Stripe interval, such as `month`.
 * @returns "Monthly" or "Yearly", or null for an interval with no word.
 */
export function intervalLabel(interval: string): string | null {
    if (interval === 'month') return t('Monthly');
    if (interval === 'year') return t('Yearly');

    return null;
}

/**
 * The status beside the product's name: a plan set to end reads as cancelled, though Stripe still answers active, and
 * an active licence with no subscription reads as free access.
 *
 * @param subscription The licence's subscription.
 * @returns The word, lower case, and its tone.
 */
export function headerStatus(subscription: PortalSubscription): { label: string; tone: SubscriptionTone } {
    if (plannedEnd(subscription) !== null) return { label: t('cancelled'), tone: 'warn' };

    if (isFreeAccess(subscription)) return { label: t('free access'), tone: 'good' };

    return { label: statusPillLabel(subscription.billing_status), tone: statusPillTone(subscription.billing_status) };
}

/**
 * The facts under the header: the plan, its price, the date that matters for its state, when free access ends, and the
 * store's connection where no This store says it.
 *
 * @param subscription The licence's subscription.
 * @param isConnectionSaid Whether to say the store is connected.
 * @returns The facts.
 */
export function headerFacts(subscription: PortalSubscription, isConnectionSaid: boolean): AccountFact[] {
    const facts = [...planFacts(subscription), ...freeAccessFacts(subscription)];

    if (isConnectionSaid) facts.push({ label: t('This store'), value: capitalise(t('connected')) });

    return facts;
}

/**
 * The line under the facts that the state needs: what happens when a cancelled plan ends, a failing card, or a checkout
 * started and not finished.
 *
 * @param subscription The licence's subscription.
 * @param consequence What ending the plan does to this store, as whenItEnds() words it.
 * @returns The line, or null when the facts say enough.
 */
export function headerCallout(subscription: PortalSubscription, consequence: string): string | null {
    if (isAbandonedCheckout(subscription.billing_status)) return abandonedCheckoutLine();

    if (plannedEnd(subscription) !== null) return t('When it ends, {consequence}', { consequence });

    if (subscription.billing_status === 'past_due' && subscription.past_due_since) {
        return t('payment failing since {date}: update your card', { date: formatDate(subscription.past_due_since) });
    }

    return null;
}

/**
 * The words over the plans: "Choose a plan" over several, nothing over one.
 *
 * @param choiceCount How many plans are offered.
 * @returns The heading, or null for none.
 */
export function planChoiceHeading(choiceCount: number): string | null {
    return choiceCount > 1 ? t('Choose a plan') : null;
}

/**
 * The plans offered before subscribing, each with its price and what it adds: the saving, and the trial only where the
 * licence can still have one.
 *
 * @param plans The plans on sale for this product.
 * @param trialDays The free days a plan offering the trial starts with for this licence, 0 for none.
 * @returns One choice per plan.
 */
export function planChoices(plans: BillingPlanOption[], trialDays: number): PlanChoice[] {
    return plans.map(option => {
        const extras: string[] = [];

        if (option.annual_saving_cents > 0) extras.push(t('save {amount}/yr', { amount: money(option.annual_saving_cents) }));
        if (option.offers_trial === true && trialDays > 0) extras.push(t('{days}-day free trial included', { days: trialDays }));
        if (trialDays === 0 && (option.offered_days ?? 0) > 0) extras.push(trialRefused(option.offered_days ?? 0));

        return {
            slug: option.slug,
            name: intervalLabel(option.interval) ?? option.name,
            price: shortPricePerInterval(option.amount_cents, option.interval),
            extras,
        };
    });
}

/**
 * Why a plan that carries the trial starts without it here.
 *
 * @param days The days the trial lasts when no rule refuses it.
 * @returns The words.
 */
function trialRefused(days: number): string {
    return tn('The {count} free day is once per account, for a store new to FFL Monkey', 'The {count} free days are once per account, for a store new to FFL Monkey', days);
}

/**
 * The plan, its price and its date.
 *
 * @param subscription The licence's subscription.
 * @returns The facts, none without a plan or for a checkout that was not finished.
 */
function planFacts(subscription: PortalSubscription): AccountFact[] {
    const { plan } = subscription;

    if (plan === null || isAbandonedCheckout(subscription.billing_status)) return [];

    const facts: AccountFact[] = [
        { label: t('Plan'), value: intervalLabel(plan.interval) ?? plan.name },
        { label: t('Price'), value: pricePerInterval(plan.amount_cents, plan.interval) },
    ];
    const date = dateFact(subscription);

    return date === null ? facts : [...facts, date];
}

/**
 * When the free access ends.
 *
 * @param subscription The licence's subscription.
 * @returns The fact, none unless the licence is on free access with an end.
 */
function freeAccessFacts(subscription: PortalSubscription): AccountFact[] {
    const endsAt = freeAccessEnd(subscription);

    return endsAt === null ? [] : [{ label: t('Free access until'), value: formatDate(endsAt) }];
}

/**
 * The fact naming the date the plan's state turns on.
 *
 * @param subscription The licence's subscription.
 * @returns The fact, or null when the state has no date to show.
 */
function dateFact(subscription: PortalSubscription): AccountFact | null {
    const endsAt = plannedEnd(subscription);

    if (endsAt !== null) return { label: t('Ends'), value: formatDate(endsAt) };

    if (subscription.billing_status === 'trialing' && subscription.trial_ends_at) {
        return { label: t('Trial ends'), value: formatDate(subscription.trial_ends_at) };
    }

    if (subscription.billing_status === 'active' && subscription.current_period_end) {
        return { label: t('Next charge'), value: formatDate(subscription.current_period_end) };
    }

    return null;
}
