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

import { useRef, useState } from 'react';

import { useBackdropDismiss } from '../../lib/backdrop';
import { cancelSoftly } from '../../shared/dialog-motion';
import { useNativeDialog } from '../../shared/use-native-dialog';

import { LEAVING_NOT_STARTED, type LeaveProgress, type OfferedOutcomes } from './change-connection-options';
import { useStoreAction } from './use-store-action';

/**
 * The door's state: whether its dialog shows, which outcomes the store offers, and what has been done on the way out.
 *
 * @returns The dialog ref and its backdrop handlers, whether the door shows (while open, and while it fades out), the
 *     offered outcomes, the leaving progress and the handlers.
 */
export function useChangeConnection() {
    const store = useStoreAction();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [leaveProgress, setLeaveProgress] = useState<LeaveProgress>(LEAVING_NOT_STARTED);
    // A click outside closes it, as Cancel and Escape do, and only when the press started outside too, so a drag from
    // inside does not. Nothing is lost by closing: the steps already taken are in `leaveProgress`, here on the door.
    const close = () => setIsOpen(false);
    const backdropHandlers = useBackdropDismiss(close);
    const isShown = useNativeDialog(dialogRef, isOpen);

    const offered: OfferedOutcomes = {
        moved: store.can('reconnect'),
        stop: store.can('disconnect'),
        leave: store.can('teardown') && store.can('disconnect'),
    };

    return {
        dialogRef,
        backdropHandlers,
        isShown,
        offered,
        isOffered: offered.moved || offered.stop || offered.leave,
        leaveProgress,
        updateLeaveProgress: setLeaveProgress,
        open: () => setIsOpen(true),
        close,
        escape: cancelSoftly(close),
    };
}
