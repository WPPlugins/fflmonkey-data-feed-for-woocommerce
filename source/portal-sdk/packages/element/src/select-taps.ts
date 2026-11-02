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

/** A react-select control or menu, by the class its `classNamePrefix` gives it. */
const SELECT_PART = /-rs__(?:control|menu)(?:\s|$)/;

/**
 * Keeps a tap on a dropdown inside the shadow root, where react-select handled it already.
 *
 * react-select watches `touchend` on the document to close on a tap outside. Seen from there, a tap in the shadow root
 * comes from the host, so every tap counts as outside and closes the menu it opened. A tap anywhere else still reaches
 * the document and closes an open menu.
 *
 * @param shadowRoot The element's shadow root.
 * @returns Nothing.
 */
export function keepSelectTapsInside(shadowRoot: ShadowRoot): void {
    shadowRoot.addEventListener('touchend', (event) => {
        if (event.composedPath().some(isSelectPart)) {
            event.stopPropagation();
        }
    });
}

/**
 * Whether a node on an event's path is a react-select control or menu.
 *
 * @param target The node.
 * @returns True for a control or a menu.
 */
function isSelectPart(target: EventTarget): boolean {
    return target instanceof Element && SELECT_PART.test(target.className.toString());
}
