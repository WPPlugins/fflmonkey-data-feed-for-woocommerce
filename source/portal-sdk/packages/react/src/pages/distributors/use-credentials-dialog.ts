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

import { useEffect, useRef, useState } from 'react';

import { useBackdropDismiss } from '../../lib/backdrop';
import { activeElementFrom } from '../../lib/dom';
import { cancelSoftly } from '../../shared/dialog-motion';
import { useNativeDialog } from '../../shared/use-native-dialog';
import type { BoardDialog } from './use-distributors-board';

/**
 * Opens the native dialog modally while a distributor is being edited, fades it in and out, and returns focus when it closes.
 *
 * @param dialog What the dialog shows and its handlers, from the board.
 * @returns The dialog's ref, its backdrop handlers, its close and Escape handlers, and what it shows: the board's dialog
 *     while open, the last open one while it fades out, null once it is closed.
 */
export function useCredentialsDialog(dialog: BoardDialog) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const opener = useRef<HTMLElement | null>(null);
    const isOpen = dialog.editing !== null;
    const [lastOpen, setLastOpen] = useState(dialog);

    if (isOpen && lastOpen !== dialog) setLastOpen(dialog);

    useEffect(() => {
        const element = dialogRef.current;
        if (element && isOpen && !element.open) opener.current = activeElementFrom(element);
    }, [isOpen]);

    const isShown = useNativeDialog(dialogRef, isOpen);

    const handleClose = () => {
        opener.current?.focus();
        dialog.onClose();
    };

    return {
        dialogRef,
        backdrop: useBackdropDismiss(dialog.onClose),
        handleClose,
        escape: cancelSoftly(dialog.onClose),
        shown: isOpen ? dialog : isShown ? lastOpen : null,
    };
}
