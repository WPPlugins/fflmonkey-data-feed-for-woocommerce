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

import { t } from '../i18n/index';
import { LeaveBoxView } from '../pages/settings/leave-box-view';

import type { useHostSlots } from './use-host-slots';

type HostSlotsViewProps = ReturnType<typeof useHostSlots>;

/**
 * This store and the Disconnect row under a state that stands in for the screen (failed, expired, switched off), so the
 * way out stays in reach; nothing when the host filled neither.
 *
 * @param props Each slot's ref and whether the host filled it.
 * @returns The slots.
 */
export function HostSlotsView({ storeSlot, leaveSlot }: HostSlotsViewProps) {
    return (
        <div className="content-wrapper account-page host-slots">
            <slot name="store" ref={storeSlot.slotRef} />
            <LeaveBoxView heading={leaveSlot.isFilled ? t('Leaving') : null} planRow={null}>
                <slot name="leave" ref={leaveSlot.slotRef} />
            </LeaveBoxView>
        </div>
    );
}
