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

import { useId, useRef, type KeyboardEvent } from 'react';

import { useBackdropDismiss } from '../lib/backdrop';
import { useModalMotion } from './use-modal-motion';

/**
 * The overlay's handlers and the title's id for a modal shell.
 *
 * @param onClose Called to close the dialog.
 * @param closeOnBackdrop Whether a click on the overlay, or Escape, closes it. An Escape a control inside already used, such as a picker closing its menu, does not.
 * @returns The backdrop handlers to spread on the overlay, the key handler, the id the title carries, and the refs the
 * overlay and the panel take so the shell fades in and out.
 */
export function useModalShell(onClose: () => void, closeOnBackdrop: boolean) {
    const backdropHandlers = useBackdropDismiss(closeOnBackdrop ? onClose : () => {});
    const titleId = useId();
    const overlay = useRef<HTMLDivElement>(null);
    const panel = useRef<HTMLDivElement>(null);

    useModalMotion(overlay, panel);

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape' && closeOnBackdrop && !event.defaultPrevented) onClose();
    };

    return { backdropHandlers, titleId, onKeyDown, overlay, panel };
}
