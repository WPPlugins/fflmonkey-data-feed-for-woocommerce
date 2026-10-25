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

import { useEffect, useRef } from 'react';

import type { DistributorRow } from './api';
import { activeElementFrom } from '../../lib/dom';
import { useBackdropDismiss } from '../../lib/backdrop';

/**
 * Opens the native dialog modally while a distributor is being edited, and returns focus when it closes.
 *
 * @param editing The distributor being edited, or null.
 * @param onClose Tells the board the dialog closed.
 * @returns The dialog's ref, its backdrop handlers, the close handler and a way to close it.
 */
export function useCredentialsDialog(editing: DistributorRow | null, onClose: () => void) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const opener = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (editing && !dialog.open) {
            opener.current = activeElementFrom(dialog);
            dialog.showModal();
        } else if (!editing && dialog.open) {
            dialog.close();
        }
    }, [editing]);

    const handleClose = () => {
        opener.current?.focus();
        onClose();
    };

    const closeDialog = () => dialogRef.current?.close();
    const backdrop = useBackdropDismiss(closeDialog);

    return { dialogRef, backdrop, handleClose, closeDialog };
}
