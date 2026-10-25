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

import { leaveBoxHeading, planRowKind } from './leave-box-model';
import { useChangeConnection } from './use-change-connection';
import { useSettingsAnchors } from './use-settings-anchors';
import { useSubscription } from './use-subscription';

/**
 * Data Feed's Settings for a store: the plan, This store, then cancelling and changing the connection in one box.
 *
 * @returns The parts' anchors, the plan's state, the connection's door, the plan's row at the foot and the box's title.
 */
export function useStoreSettings() {
    const anchors = useSettingsAnchors();
    const subscription = useSubscription();
    const door = useChangeConnection();
    const planRow = subscription.status === 'ready' ? planRowKind(subscription.subscription) : null;

    return {
        anchors,
        subscription,
        door,
        planRow,
        heading: leaveBoxHeading({ product: 'data_feed', planRow, hasLeaveRow: door.isOffered }),
    };
}
