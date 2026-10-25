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

/**
 * The element that has focus, seen from where `node` renders: its own shadow root's, not the document's.
 *
 * @param node Any node in the tree the focus is looked up in.
 * @returns The focused element, or null when it is not an HTMLElement.
 */
export function activeElementFrom(node: Node | null | undefined): HTMLElement | null {
    const rootNode = node?.getRootNode();
    const activeElement = rootNode instanceof ShadowRoot || rootNode instanceof Document ? rootNode.activeElement : document.activeElement;

    return activeElement instanceof HTMLElement ? activeElement : null;
}

/** What Tab can stop on inside a container. */
const TAB_STOPS = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Keeps Tab inside a container: past its last stop focus goes to its first, and Shift+Tab before its first goes to its last.
 *
 * @param event The key press.
 * @param container The element focus stays in, or null when it is not on the page.
 */
export function keepTabInside(event: { key: string; shiftKey: boolean; preventDefault: () => void }, container: HTMLElement | null): void {
    if (event.key !== 'Tab' || container === null) return;

    const stops = Array.from(container.querySelectorAll<HTMLElement>(TAB_STOPS));
    if (stops.length === 0) return;

    const active = activeElementFrom(container);
    const isOutside = active === null || !container.contains(active);
    const target = event.shiftKey ? stops[stops.length - 1] : stops[0];
    const edge = event.shiftKey ? stops[0] : stops[stops.length - 1];

    if (!isOutside && active !== edge) return;

    event.preventDefault();
    target.focus();
}

/**
 * Whether an event happened inside `node`, read from its composed path so a shadow boundary does not hide the target.
 *
 * @param event The event, as seen from the document.
 * @param node The node asked about.
 * @returns True when the node is on the event's path.
 */
export function eventIsInside(event: Event, node: Node | null | undefined): boolean {
    if (!node) return false;

    return event.composedPath().includes(node);
}

/**
 * Scrolls a list's row into the middle of the window when it is not fully on screen.
 *
 * @param container The element holding the rows, each marked with `data-record-id`.
 * @param recordId The record whose row is wanted.
 */
export function scrollRecordIntoView(container: HTMLElement | null, recordId: string): void {
    const row = findRecordRow(container, recordId);

    if (row === null || isInWindow(row)) return;

    row.scrollIntoView({ block: 'center' });
}

/**
 * A record's row inside a container.
 *
 * @param container The element holding the rows.
 * @param recordId The record's id.
 * @returns The row, or null when the container or the row is missing.
 */
function findRecordRow(container: HTMLElement | null, recordId: string): HTMLElement | null {
    if (container === null) return null;

    const rows = Array.from(container.querySelectorAll<HTMLElement>('[data-record-id]'));

    return rows.find(row => row.dataset.recordId === recordId) ?? null;
}

/**
 * Whether an element is fully inside the window's height.
 *
 * @param element The element.
 * @returns True when its top and bottom are both on screen.
 */
function isInWindow(element: HTMLElement): boolean {
    const box = element.getBoundingClientRect();

    return box.top >= 0 && box.bottom <= window.innerHeight;
}
