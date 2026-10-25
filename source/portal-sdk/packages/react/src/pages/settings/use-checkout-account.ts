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

import { useHostFormConfirm } from '../../shared/use-host-form-confirm';
import { useSlotFilled } from '../../shared/use-slot-filled';

import { leaveBoxHeading, planRowKind } from './leave-box-model';
import { useSubscription } from './use-subscription';

/**
 * FFL Checkout's Account screen: the plan, and what the store's plugin puts into the page's two slots, This store and
 * its Disconnect row, whose form asks in the screens' window before it posts.
 *
 * @returns The plan's state, the two slots, the plan's row at the foot and the box's title.
 */
export function useCheckoutAccount() {
    const subscription = useSubscription();
    const storeSlot = useSlotFilled();
    const leaveSlot = useSlotFilled();
    useHostFormConfirm(leaveSlot.slotRef);
    const planRow = subscription.status === 'ready' ? planRowKind(subscription.subscription) : null;

    return {
        subscription,
        storeSlot,
        leaveSlot,
        planRow,
        heading: leaveBoxHeading({ product: 'ffl_checkout', planRow, hasLeaveRow: leaveSlot.isFilled }),
    };
}
