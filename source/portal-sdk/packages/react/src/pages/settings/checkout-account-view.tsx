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

import { LeaveBoxView, PlanRowView } from './leave-box-view';
import { SubscriptionView } from './subscription-view';
import type { useCheckoutAccount } from './use-checkout-account';

type CheckoutAccountViewProps = ReturnType<typeof useCheckoutAccount>;

/**
 * The Account screen: the plan under the title, the store's This store, then cancelling and the store's Disconnect in
 * one box. The plugin fills the `store` and `leave` slots with its own markup.
 *
 * @param props The plan's state, the slots, and the box's title and plan row.
 * @returns The screen.
 */
export function CheckoutAccountView({ subscription, storeSlot, leaveSlot, planRow, heading }: CheckoutAccountViewProps) {
    return (
        <div className="content-wrapper account-page">
            <div className="account-part">
                <div className="content-header">
                    <h3>{t('Account')}</h3>
                </div>
                <SubscriptionView state={subscription} isStoreShown={storeSlot.isFilled} />
            </div>
            <slot name="store" ref={storeSlot.slotRef} />
            <LeaveBoxView heading={heading} planRow={<PlanRowView state={subscription} kind={planRow} />}>
                <slot name="leave" ref={leaveSlot.slotRef} />
            </LeaveBoxView>
        </div>
    );
}
