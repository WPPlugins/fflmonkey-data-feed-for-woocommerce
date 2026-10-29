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

import { ChangeConnectionDoorView } from './change-connection-door-view';
import type { LeaveProgress, OfferedOutcomes, UpdateLeaveProgress } from './change-connection-options';
import { useChangeConnectionDoor } from './use-change-connection-door';

type ChangeConnectionDoorProps = {
    offered: OfferedOutcomes;
    leaveProgress: LeaveProgress;
    onLeaveProgress: UpdateLeaveProgress;
    onDone: () => void;
};

/**
 * The open dialog; mounted only while open, so each opening starts at the choice, with the door's leaving progress.
 *
 * @param props The outcomes offered, the leaving progress, and what to do when the merchant is done.
 * @returns The dialog's content.
 */
export function ChangeConnectionDoor({ offered, leaveProgress, onLeaveProgress, onDone }: ChangeConnectionDoorProps) {
    const door = useChangeConnectionDoor(offered, leaveProgress, onLeaveProgress);

    return <ChangeConnectionDoorView door={door} offered={offered} onDone={onDone} />;
}
