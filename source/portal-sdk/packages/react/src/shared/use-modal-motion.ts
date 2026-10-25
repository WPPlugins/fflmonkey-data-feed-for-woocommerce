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

import { useLayoutEffect, type RefObject } from 'react';

import { animateIn, animateOut, canAnimate, LIFT, type PanelMotion } from './dialog-motion';

/**
 * Fades a modal shell in as it mounts, and out after it unmounts: whoever closes it, the shell is gone from the page at once
 * and an inert copy of it fades away in its place.
 *
 * @param overlay The shell's overlay.
 * @param panel The shell's panel, inside the overlay.
 * @param motion How the panel comes and goes; lifted unless another is given.
 */
export function useModalMotion(overlay: RefObject<HTMLDivElement | null>, panel: RefObject<HTMLDivElement | null>, motion: PanelMotion = LIFT): void {
    useLayoutEffect(() => {
        const overlayElement = overlay.current;
        const panelElement = panel.current;
        if (!overlayElement || !panelElement || !canAnimate(overlayElement)) return;

        const parent = overlayElement.parentNode;
        animateIn(overlayElement, panelElement, undefined, motion);

        return () => queueMicrotask(() => {
            if (!overlayElement.isConnected && parent?.isConnected) fadeOutCopy(overlayElement, parent, motion);
        });
    }, [overlay, panel, motion]);
}

/**
 * Puts an inert, hidden-from-assistive-tech copy of a closed shell where it was, fades it out, then removes it.
 *
 * @param overlayElement The shell's overlay, already off the page.
 * @param parent Where it was.
 * @param motion How the panel leaves.
 */
function fadeOutCopy(overlayElement: HTMLElement, parent: Node, motion: PanelMotion): void {
    const copy = overlayElement.cloneNode(true) as HTMLElement;
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.style.pointerEvents = 'none';
    copy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
    parent.appendChild(copy);

    const panelCopy = copy.firstElementChild;
    if (!panelCopy) {
        copy.remove();

        return;
    }

    const animations = animateOut(copy, panelCopy, undefined, motion);
    void Promise.all(animations.map(animation => animation.finished.catch(() => undefined))).then(() => copy.remove());
}
