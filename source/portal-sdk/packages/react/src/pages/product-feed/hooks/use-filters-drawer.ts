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

import { useId, useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from 'react';

import { useBackdropDismiss } from '../../../lib/backdrop';
import { activeElementFrom } from '../../../lib/dom';
import { SLIDE_FROM_RIGHT } from '../../../shared/dialog-motion';
import { useModalMotion } from '../../../shared/use-modal-motion';
import { closesPanel, wrappedFocusIndex } from '../lib/filters-drawer-model';

/** The controls the Tab key stops at. */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * The filters panel's behaviour: it slides in from the right, closes on a click beside it or on Escape once no dropdown
 * inside shows its options, takes the focus while open, keeps Tab and Shift+Tab inside it, and gives the focus back when it
 * closes.
 *
 * @param onClose Closes the panel.
 * @returns The refs the layer and the panel take, the layer's handlers, and the id the heading carries.
 */
export function useFiltersDrawer(onClose: () => void) {
    const layer = useRef<HTMLDivElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const titleId = useId();
    const backdropHandlers = useBackdropDismiss(onClose);

    useModalMotion(layer, panel, SLIDE_FROM_RIGHT);
    useFocusWhileOpen(panel);

    const onKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Tab') {
            keepFocusInside(panel.current, event);

            return;
        }

        const hasOpenList = panel.current?.querySelector('[role="listbox"]') != null;

        if (closesPanel(event.key, hasOpenList)) onClose();
    };

    return { layer, panel, titleId, backdropHandlers, onKeyDownCapture };
}

/**
 * Sends Tab from the panel's last control to its first, and Shift+Tab from its first to its last.
 *
 * @param panel The panel, or null before it is drawn.
 * @param event The Tab press.
 */
function keepFocusInside(panel: HTMLDivElement | null, event: KeyboardEvent<HTMLDivElement>): void {
    if (!panel) return;

    const controls = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
    const focused = activeElementFrom(panel);
    const current = focused === null ? -1 : controls.indexOf(focused);
    const target = wrappedFocusIndex(current, controls.length, event.shiftKey);

    if (target === null) return;

    event.preventDefault();
    controls[target].focus();
}

/**
 * Moves the focus into the panel as it opens, and back to where it was once it closes.
 *
 * @param panel The panel.
 */
function useFocusWhileOpen(panel: RefObject<HTMLDivElement | null>): void {
    useLayoutEffect(() => {
        const element = panel.current;
        if (!element) return undefined;

        const focusedBefore = activeElementFrom(element);
        element.focus({ preventScroll: true });

        return () => {
            if (focusedBefore?.isConnected) focusedBefore.focus({ preventScroll: true });
        };
    }, [panel]);
}
