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

import type { PortalSubscription } from './billing-api';
import { isAbandonedCheckout } from './billing-format';

/** The fields that say whether a licence runs free, and until when. */
type FreeAccessFields = Pick<PortalSubscription, 'license_status' | 'billing_status' | 'free_access_ends_at' | 'free_access'>;

/**
 * Whether the licence runs free: active, with nothing subscribed at Stripe (no billing row, or a checkout started and
 * not finished), or with a cancelled plan while a free access the server reports runs (an operator's grant ends a paid
 * plan, which Stripe then calls `canceled`). A running subscription is never free access.
 *
 * @param subscription The licence's subscription.
 * @returns True for an active licence with no subscription.
 */
export function isFreeAccess(subscription: FreeAccessFields): boolean {
    if (subscription.license_status !== 'active') return false;
    if (subscription.billing_status === null || isAbandonedCheckout(subscription.billing_status)) return true;

    return subscription.billing_status === 'canceled' && Boolean(subscription.free_access);
}

/**
 * When the licence's free access ends.
 *
 * @param subscription The licence's subscription.
 * @returns The end as the API sends it, or null when the licence is not on free access or its free access has no end.
 */
export function freeAccessEnd(subscription: FreeAccessFields): string | null {
    if (!isFreeAccess(subscription)) return null;
    if (subscription.free_access) return subscription.free_access.ends_at;

    return subscription.free_access_ends_at || null;
}

/**
 * Whether the plans and Subscribe are offered: the server allows a subscription, a plan is on sale, and the licence does
 * not run free.
 *
 * @param subscription The licence's subscription.
 * @param planCount How many plans are on sale for its product.
 * @returns True when the merchant can choose a plan and subscribe.
 */
export function offersPlans(subscription: FreeAccessFields & Pick<PortalSubscription, 'can_subscribe'>, planCount: number): boolean {
    return subscription.can_subscribe && planCount > 0 && !isFreeAccess(subscription);
}
