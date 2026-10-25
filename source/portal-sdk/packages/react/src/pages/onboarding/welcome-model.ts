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

import type { PortalSubscription } from '../settings/billing-api';
import { dateLocale, t } from '../../i18n/index';

/**
 * What the payment bought, in one line, read from the subscription.
 *
 * @param subscription The licence's subscription, or undefined before it has loaded.
 * @returns The line under the welcome.
 */
export function paymentLine(subscription: PortalSubscription | undefined): string {
    if (subscription?.billing_status === 'trialing' && subscription.trial_ends_at) {
        return t('Your free trial runs until {date}. Nothing is charged before then.', { date: formatDate(subscription.trial_ends_at) });
    }

    if (subscription?.billing_status === 'active') {
        return t('Payment received, your subscription is active.');
    }

    return t('Your licence is active.');
}

/**
 * A date in words: "October 20, 2026".
 *
 * @param iso The date, as the backend sent it.
 * @returns The date in US English.
 */
export function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(dateLocale('en-US'), { day: 'numeric', month: 'long', year: 'numeric' });
}
