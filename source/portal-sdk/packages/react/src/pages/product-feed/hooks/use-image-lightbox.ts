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

import { useCallback, useEffect, useRef } from 'react';

import { useBackdropDismiss } from '../../../lib/backdrop';
import { cancelSoftly, closeDialog, showDialog } from '../../../shared/dialog-motion';

/**
 * The lightbox's behaviour: it opens itself on mount, closes from the backdrop, and steps with the arrow keys,
 * which are bound to the document and wrap at both ends.
 *
 * @param count How many photographs there are.
 * @param index Which one is showing.
 * @param onIndex Moves to another one.
 * @returns The dialog ref, the backdrop handlers, and the step, close and Escape handlers.
 */
export function useImageLightbox(count: number, index: number, onIndex: (next: number) => void) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const backdropHandlers = useBackdropDismiss(() => void closeDialog(dialogRef.current));

    const stepBy = useCallback(
        (offset: number) => onIndex((index + offset + count) % count),
        [index, count, onIndex]
    );

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog || dialog.open) return;

        showDialog(dialog);
    }, []);

    useEffect(() => {
        if (count < 2) return;

        const handleKeyDown = arrowKeyHandler(stepBy);

        document.addEventListener('keydown', handleKeyDown);

        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [stepBy, count]);

    return {
        dialogRef,
        backdropHandlers,
        stepBy,
        close: () => void closeDialog(dialogRef.current),
        /** Escape fades the lightbox out like its close button. */
        escape: cancelSoftly(() => void closeDialog(dialogRef.current)),
    };
}

/**
 * A keydown handler that steps right and left on the arrow keys and ignores every other key.
 *
 * @param stepBy Moves by an offset.
 * @returns The handler.
 */
function arrowKeyHandler(stepBy: (offset: number) => void): (event: KeyboardEvent) => void {
    return event => {
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            stepBy(1);
            return;
        }
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            stepBy(-1);
        }
    };
}
