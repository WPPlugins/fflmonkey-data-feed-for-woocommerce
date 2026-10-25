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

/** The keys passed on to the editor by pressing them on it: they move or close it rather than type. */
const PRESSED_KEYS = new Set(['Enter', 'Tab', 'Escape']);

/** How many frames to wait for an editor to appear before the held keys are dropped. */
const FRAMES_TO_WAIT = 20;

/** The key presses given back to an editor, which are never held again. */
const givenBack = new WeakSet<Event>();

/**
 * Whether a key is one to hold while the grid reopens an editor: a character, Backspace, or a key that moves on; never one
 * being composed, nor one given back.
 *
 * @param event The key press.
 * @returns True for a key to hold.
 */
export function isHeldKey(event: KeyboardEvent): boolean {
    if (givenBack.has(event) || event.isComposing || event.key === 'Process' || event.key === 'Dead') return false;
    if (event.ctrlKey || event.metaKey || event.altKey) return false;

    return event.key.length === 1 || event.key === 'Backspace' || PRESSED_KEYS.has(event.key);
}

/**
 * Gives the held keys to the editor that is open in the grid: characters are added to it, Backspace takes one away, and
 * Enter, Tab and Escape are pressed on it, the next keys going to whichever editor that opens.
 *
 * @param grid The grid's box.
 * @param keys The held keys, in the order they were pressed.
 * @returns Once every key is given, or dropped when no editor opens.
 */
export async function replayKeys(grid: HTMLElement, keys: readonly string[]): Promise<void> {
    let input = await editorInput(grid, null);

    for (const key of keys) {
        if (input === null) return;

        if (PRESSED_KEYS.has(key)) {
            const press = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, composed: true });
            givenBack.add(press);
            input.dispatchEvent(press);
            input = await editorInput(grid, input);
            continue;
        }

        input.value = key === 'Backspace' ? input.value.slice(0, -1) : input.value + key;
        input.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

/**
 * The input of the editor open in the grid, waiting a few frames for one to appear.
 *
 * @param grid The grid's box.
 * @param previous An input to wait past, after a key moved to another cell, or null for any.
 * @returns The input, or null when none appears.
 */
async function editorInput(grid: HTMLElement, previous: HTMLInputElement | null): Promise<HTMLInputElement | null> {
    for (let frame = 0; frame < FRAMES_TO_WAIT; frame++) {
        const input = grid.querySelector<HTMLInputElement>('.ag-cell-inline-editing input');
        if (input !== null && input !== previous) return input;

        await new Promise(resolve => window.requestAnimationFrame(() => resolve(undefined)));
    }

    return null;
}
