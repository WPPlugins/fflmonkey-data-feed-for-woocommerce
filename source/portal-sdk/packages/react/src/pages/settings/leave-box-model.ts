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

import type { PortalSubscription } from './billing-api';
import { formatDate } from './billing-format';
import { cancelLines, canCancelPlan, plannedEnd } from './cancel-model';

/** What the plan's row at the foot of the page holds: Cancel, the end of a cancelled plan, or nothing. */
export type PlanRowKind = 'cancel' | 'ended' | null;

/** Which product's page the box closes, and which rows it holds. */
export type LeaveBoxRows = { product: string; planRow: PlanRowKind; hasLeaveRow: boolean };

/**
 * The plan's row: Cancel while a plan runs and renews, the date it stops once it is set to end, nothing otherwise.
 *
 * @param subscription The licence's subscription.
 * @returns The row's kind.
 */
export function planRowKind(subscription: PortalSubscription): PlanRowKind {
    if (canCancelPlan(subscription)) return 'cancel';
    if (plannedEnd(subscription) !== null) return 'ended';

    return null;
}

/**
 * The box's title, naming what its rows do.
 *
 * @param rows The product and the rows the box holds.
 * @returns The title, or null when the box holds no row.
 */
export function leaveBoxHeading({ product, planRow, hasLeaveRow }: LeaveBoxRows): string | null {
    const isCheckout = product === 'ffl_checkout';

    if (planRow !== null && hasLeaveRow) return isCheckout ? t('Cancel or disconnect') : t('Cancel or change connection');
    if (hasLeaveRow) return isCheckout ? t('Leaving') : t('Connection');
    if (planRow !== null) return t('Cancel');

    return null;
}

/**
 * What cancelling does, beside the Cancel button, in the words of the window it opens.
 *
 * @param subscription The licence's subscription.
 * @param consequence What ending the plan does to this store, as whenItEnds() words it.
 * @returns The sentences.
 */
export function cancelRowText(subscription: PortalSubscription, consequence: string): string {
    return cancelLines(subscription, consequence).join(' ');
}

/**
 * When a cancelled plan stops.
 *
 * @param subscription The licence's subscription, set to end.
 * @returns The sentence, or null when the plan is not set to end.
 */
export function endedRowText(subscription: PortalSubscription): string | null {
    const endsAt = plannedEnd(subscription);

    return endsAt === null ? null : t('Cancelled. It runs until {date}.', { date: formatDate(endsAt) });
}
