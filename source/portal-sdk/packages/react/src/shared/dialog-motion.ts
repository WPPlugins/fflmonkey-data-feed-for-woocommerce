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

/** How long a dialog takes to open, in milliseconds. */
const OPEN_MS = 200;

/** How long a dialog takes to close, in milliseconds. */
const CLOSE_MS = 150;

const PANEL_HIDDEN: Keyframe = { opacity: 0, transform: 'translateY(12px) scale(0.98)' };
const PANEL_SHOWN: Keyframe = { opacity: 1, transform: 'none' };
const FADED: Keyframe = { opacity: 0 };
const SHOWN: Keyframe = { opacity: 1 };

/** How a panel comes into place and leaves it: its keyframe out of sight and in place. */
export type PanelMotion = { hidden: Keyframe; shown: Keyframe };

/** Lifted into place, as a dialog opens in the middle of the window. */
export const LIFT: PanelMotion = { hidden: PANEL_HIDDEN, shown: PANEL_SHOWN };

/** Slid in from the right edge of the window, as a side panel opens. */
export const SLIDE_FROM_RIGHT: PanelMotion = { hidden: { transform: 'translateX(100%)' }, shown: { transform: 'none' } };

/** The dialogs fading out now, with their fade: a second close starts no second fade, and a reopen calls it off. */
const fading = new WeakMap<HTMLDialogElement, Animation[]>();

/**
 * Whether an element can be animated: the browser has the Web Animations API and the person has not asked for less motion.
 *
 * @param element The element to animate.
 * @returns True when a dialog may fade in and out.
 */
export function canAnimate(element: Element): boolean {
    if (typeof element.animate !== 'function') return false;

    return !(typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/**
 * Plays keyframes on an element or its backdrop, or nothing where the browser cannot.
 *
 * @param element The element.
 * @param keyframes From and to.
 * @param timing The duration, the easing and how the end state holds.
 * @param pseudoElement `::backdrop` for a native dialog's backdrop.
 * @returns The animation, or null when none could start.
 */
function play(element: Element, keyframes: Keyframe[], timing: KeyframeAnimationOptions, pseudoElement?: string): Animation | null {
    try {
        return element.animate(keyframes, pseudoElement ? { ...timing, pseudoElement } : timing);
    } catch {
        return null;
    }
}

/**
 * The animation's end, whether it finished or was cancelled.
 *
 * @param animation The animation, or null for none.
 * @returns Once it is over.
 */
function ended(animation: Animation | null): Promise<void> {
    return animation ? animation.finished.then(() => undefined, () => undefined) : Promise.resolve();
}

/**
 * Fades a backdrop in and brings a panel into place.
 *
 * @param backdrop The element whose opacity fades in (the overlay, or a native dialog's `::backdrop`).
 * @param panel The dialog's panel.
 * @param backdropPseudo `::backdrop` when the backdrop is a native dialog's.
 * @param motion How the panel comes into place; lifted unless another is given.
 */
export function animateIn(backdrop: Element, panel: Element, backdropPseudo?: string, motion: PanelMotion = LIFT): void {
    if (!canAnimate(panel)) return;

    const timing: KeyframeAnimationOptions = { duration: OPEN_MS, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' };
    play(backdrop, [FADED, SHOWN], timing, backdropPseudo);
    play(panel, [motion.hidden, motion.shown], timing);
}

/**
 * Fades a backdrop out and takes a panel away, holding them hidden at the end.
 *
 * @param backdrop The element whose opacity fades out.
 * @param panel The dialog's panel.
 * @param backdropPseudo `::backdrop` when the backdrop is a native dialog's.
 * @param motion How the panel leaves; dropped away unless another is given.
 * @returns The two animations, to cancel once the dialog is gone.
 */
export function animateOut(backdrop: Element, panel: Element, backdropPseudo?: string, motion: PanelMotion = LIFT): Animation[] {
    const timing: KeyframeAnimationOptions = { duration: CLOSE_MS, easing: 'ease-in', fill: 'forwards' };

    return [play(backdrop, [SHOWN, FADED], timing, backdropPseudo), play(panel, [motion.shown, motion.hidden], timing)].filter(
        (animation): animation is Animation => animation !== null,
    );
}

/**
 * Whether a native dialog is fading out, still open until the fade ends.
 *
 * @param dialog The dialog.
 * @returns True during the fade.
 */
export function isFading(dialog: HTMLDialogElement): boolean {
    return fading.has(dialog);
}

/**
 * Opens a native dialog as a modal, fading it in; one fading out stays open instead.
 *
 * @param dialog The dialog.
 */
export function showDialog(dialog: HTMLDialogElement): void {
    const fade = fading.get(dialog);
    if (fade) {
        fading.delete(dialog);
        fade.forEach(animation => animation.cancel());
    }

    if (!dialog.open) dialog.showModal();
    animateIn(dialog, dialog, '::backdrop');
}

/**
 * Closes a native dialog once it has faded out, or at once where it cannot animate. Its `close` event fires after the fade,
 * so whatever the dialog shows stays until it is gone; a dialog reopened or already closed by then is left as it is.
 *
 * @param dialog The dialog, or null when it is not drawn.
 * @returns Once the dialog is closed.
 */
export function closeDialog(dialog: HTMLDialogElement | null): Promise<void> {
    if (!dialog || !dialog.open || fading.has(dialog)) return Promise.resolve();

    if (!canAnimate(dialog)) {
        dialog.close();

        return Promise.resolve();
    }

    const animations = animateOut(dialog, dialog, '::backdrop');
    fading.set(dialog, animations);

    return Promise.all(animations.map(ended)).then(() => {
        if (fading.get(dialog) !== animations) return;

        fading.delete(dialog);
        if (dialog.open) dialog.close();
        animations.forEach(animation => animation.cancel());
    });
}

/**
 * A native dialog's `cancel` (Escape) turned into the same fade as any other close.
 *
 * @param close What closing the dialog does.
 * @returns The handler for the dialog's `onCancel`.
 */
export function cancelSoftly(close: () => void): (event: { preventDefault: () => void }) => void {
    return event => {
        event.preventDefault();
        close();
    };
}
