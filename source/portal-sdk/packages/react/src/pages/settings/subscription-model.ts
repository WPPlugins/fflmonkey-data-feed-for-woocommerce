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

import type { PortalCancelResult } from './billing-api';
import { isAbandonedCheckout, statusLabel, whenItEnds } from './billing-format';
import { noPlanEndedNote } from './cancel-model';

export type SubscriptionTone = 'neutral' | 'good' | 'warn' | 'bad';

/**
 * The status pill's text; no billing row, or a checkout started and not finished, reads as not subscribed, as on the
 * account's Billing page.
 *
 * @param status The Stripe billing status, or null with no subscription.
 * @returns The label, lower case.
 */
export function statusPillLabel(status: string | null): string {
    return status === null || isAbandonedCheckout(status) ? t('not subscribed') : statusLabel(status);
}

/**
 * The status pill's colour.
 *
 * @param status The Stripe billing status, or null with no subscription.
 * @returns The tone the pill's class name carries.
 */
export function statusPillTone(status: string | null): SubscriptionTone {
    if (status === null || isAbandonedCheckout(status)) {
        return 'neutral';
    }

    if (status === 'active' || status === 'trialing') {
        return 'good';
    }

    if (status === 'past_due' || status === 'paused') {
        return 'warn';
    }

    return 'bad';
}

/**
 * The note after cancelling, worded from the server's `reason`: what happens to the money, and what happens to the shop.
 *
 * @param result What the cancel answered.
 * @param product The licence's product, which decides what the store loses.
 * @param isOwnWebsite Whether the store is its own website, which loses its API keys rather than its plugin's work.
 * @param platform The platform whose admin shows the screens.
 * @returns The sentence shown under the actions.
 */
export function cancellationNote(
    result: Pick<PortalCancelResult, 'reason' | 'cancelled'>,
    product: string,
    isOwnWebsite = false,
    platform: PortalHost['platform'] = 'woocommerce',
): string {
    const noPlanEnded = noPlanEndedNote(result);

    if (noPlanEnded !== null) return noPlanEnded;

    const consequence = whenItEnds(product, isOwnWebsite, platform);

    return result.reason === 'ended_now'
        ? t('Cancelled, and the trial has ended: {consequence}', { consequence })
        : t('Cancelled. It runs until the end of the paid period, and then {consequence}', { consequence });
}
