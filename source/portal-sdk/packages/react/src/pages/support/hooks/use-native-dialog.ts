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

import { useEffect, useState, type RefObject } from 'react';

import { canAnimate, closeDialog as fadeOutAndClose, isFading, showDialog } from '../../../shared/dialog-motion';

/**
 * Keeps a native dialog open while asked, as a modal where the browser can, fading it in and out.
 *
 * @param dialog The dialog element.
 * @param isOpen Whether it should be open.
 * @returns Whether its content should show: while it is open, and while it fades out.
 */
export function useNativeDialog(dialog: RefObject<HTMLDialogElement | null>, isOpen: boolean): boolean {
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        const element = dialog.current;
        if (!element) return;

        if (isOpen && (!element.open || isFading(element))) {
            openDialog(element);

            return;
        }

        if (!isOpen && element.open) {
            if (!canAnimate(element)) {
                closeDialog(element);

                return;
            }

            setIsClosing(true);
            void fadeOutAndClose(element).then(() => setIsClosing(false));
        }
    }, [dialog, isOpen]);

    return isOpen || isClosing;
}

/**
 * Opens the dialog as a modal, or by its attribute where `showModal` is missing.
 *
 * @param element The dialog.
 */
function openDialog(element: HTMLDialogElement): void {
    if (typeof element.showModal === 'function') {
        showDialog(element);

        return;
    }

    element.setAttribute('open', '');
}

/**
 * Closes the dialog, or by its attribute where `close` is missing.
 *
 * @param element The dialog.
 */
function closeDialog(element: HTMLDialogElement): void {
    if (typeof element.close === 'function') {
        element.close();

        return;
    }

    element.removeAttribute('open');
}
