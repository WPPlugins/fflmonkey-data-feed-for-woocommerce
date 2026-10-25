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
import { dayOf } from '../../lib/time-ago';

import type { PortalCancelResult, PortalSubscription } from './billing-api';
import { pricePerInterval } from './billing-format';
import { noPlanEndedNote } from './cancel-model';

/** What the merchant wants to happen: a moved site, a pause in updates, or leaving for good. */
export type Outcome = 'moved' | 'stop' | 'leave';

/** The outcomes in the order the door lists them. */
export const OUTCOMES = ['moved', 'stop', 'leave'] as const;

/** Which outcomes the store said it can run. */
export type OfferedOutcomes = Record<Outcome, boolean>;

/**
 * What the merchant has already done on the way out.
 *
 * Held by the door, not by the steps. The steps unmount when another outcome is picked, and the dialog's content
 * unmounts when it closes, and with the state inside the steps both threw it away: a merchant who cancelled, glanced
 * at "Stop updates" and came back was offered Cancel plan again for a plan already cancelled, and the same for
 * products already removed.
 *
 * A cancelled plan is also read back from billing's `ends_at`, which survives a reload: billing still answers `active`
 * until the period ends. The removal has nothing on the server to read back (it runs in the store, in the background),
 * so after a reload step two is offered again; running it twice changes nothing.
 */
export type LeaveProgress = {
    /** What the cancel answered, in words; null until it has. */
    cancelledNote: string | null;
    hasVouched: boolean;
    hasRemoved: boolean;
};

/** Nothing done yet on the way out. */
export const LEAVING_NOT_STARTED: LeaveProgress = { cancelledNote: null, hasVouched: false, hasRemoved: false };

/** Records a step done on the way out, from what was done before it. */
export type UpdateLeaveProgress = (update: (was: LeaveProgress) => LeaveProgress) => void;

/** Whether billing answered: a plan that could not be read is never "no plan". */
export type PlanKnowledge = 'known' | 'loading' | 'failed';

/**
 * How well the plan is known, from billing's answer so far.
 *
 * @param subscription Billing's subscription, once it has loaded.
 * @param hasBillingFailed Whether the billing request failed.
 * @returns Known, still loading, or failed.
 */
export function planKnowledgeOf(subscription: PortalSubscription | undefined, hasBillingFailed: boolean): PlanKnowledge {
    if (subscription) return 'known';

    return hasBillingFailed ? 'failed' : 'loading';
}

/**
 * The plan's name and price in one phrase, if there is one.
 *
 * @param subscription Billing's subscription, once it has loaded.
 * @returns "Data Feed, $17.99 a month", or null without a plan.
 */
export function planDescription(subscription: PortalSubscription | undefined): string | null {
    if (!subscription?.plan) return null;

    return `${subscription.plan.name}, ${pricePerInterval(subscription.plan.amount_cents, subscription.plan.interval)}`;
}

/**
 * Whether the first step of leaving, dealing with the plan, is done.
 *
 * @param planKnowledge How well the plan is known.
 * @param isBilled Whether there is a paid plan to cancel.
 * @param hasCancelled Whether the plan was cancelled from this dialog.
 * @param hasVouched Whether the merchant vouched for a plan that could not be read.
 * @returns True when the next step may run.
 */
export function isPlanStepDone(planKnowledge: PlanKnowledge, isBilled: boolean, hasCancelled: boolean, hasVouched: boolean): boolean {
    if (planKnowledge === 'known') return !isBilled || hasCancelled;

    return planKnowledge === 'failed' && hasVouched;
}

/**
 * Why Remove products is locked, for the tooltip on it; null once it can be pressed. Nothing extra while a step runs:
 * the button already says "Working…".
 *
 * @param planKnowledge How well the plan is known.
 * @param isPlanDone Whether the plan step is done.
 * @param isWordTyped Whether REMOVE has been typed.
 * @returns One sentence, or null.
 */
export function removeLockedReason(planKnowledge: PlanKnowledge, isPlanDone: boolean, isWordTyped: boolean): string | null {
    if (!isPlanDone) return planKnowledge === 'known' ? t('Cancel your plan first.') : t('Finish step 1 first.');

    return isWordTyped ? null : t('Type REMOVE in the box to turn this on.');
}

/**
 * Why Disconnect is locked, for the tooltip on it; null once it can be pressed.
 *
 * @param hasRemoved Whether the products were removed.
 * @returns One sentence, or null.
 */
export function disconnectLockedReason(hasRemoved: boolean): string | null {
    return hasRemoved ? null : t('Remove the products first.');
}

/**
 * The plan step's note for a plan set to end on a date, read back from billing.
 *
 * @param endsAt When the plan ends.
 * @returns One sentence saying when the charges stop.
 */
export function planEndsNote(endsAt: string): string {
    return t('Cancelled. It runs until {date}, and nothing more is charged after that.', { date: dayOf(endsAt) });
}

/**
 * The plan step's note after its cancel, worded from the server's `reason`.
 *
 * @param result What the cancel answered.
 * @returns One sentence saying when the charges stop, or null when nothing was cancelled and nothing was already (a
 *          payment arrived first, a newer checkout is still open), which leaves the step to do.
 */
export function cancelledPlanNote(result: Pick<PortalCancelResult, 'reason' | 'ends_at' | 'cancelled'>): string | null {
    if (!result.cancelled && result.reason !== 'already_cancelled') return null;

    const noPlanEnded = noPlanEndedNote(result);

    if (noPlanEnded !== null) return noPlanEnded;

    if (result.reason === 'ended_now' || !result.ends_at) return t('Cancelled. Nothing more will be charged.');

    return planEndsNote(result.ends_at);
}
