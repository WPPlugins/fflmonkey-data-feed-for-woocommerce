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

import { msg } from '../../i18n/index';

/** The add-on's refusals in the screen's own words, which win over the backend's English. */
export const SUBSCRIPTION_REFUSALS: Readonly<Record<string, string>> = {
    fastbound_not_subscribed: msg("FastBound is not part of this website's subscription. Subscribe to FastBound to connect and sync it."),
    product_not_included: msg('FastBound is part of Data Feed, and this is not a Data Feed license.'),
    license_not_active: msg("This website's Data Feed license is not active, so FastBound cannot be added to it now."),
    fastbound_already_subscribed: msg("FastBound is already part of this website's subscription."),
    fastbound_payment_owed: msg('A FastBound payment is owed. Pay that invoice to turn FastBound back on.'),
    fastbound_free: msg('FastBound is free for this website, so there is nothing to pay.'),
    fastbound_sales_closed: msg('FastBound cannot be bought here yet.'),
    fastbound_not_cancelable: msg('Only a paid FastBound subscription that renews can be canceled.'),
    fastbound_not_keepable: msg('Only a paid FastBound subscription set to end can be kept.'),
    store_key_predates_reset: msg('Your FFL Monkey password changed after this website connected. Reconnect the website, or do this in your FFL Monkey account.'),
    stripe_unavailable: msg('We could not reach our payment provider just now. Try again in a few minutes.'),
};
