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

/** A box on the page, as getBoundingClientRect() gives it. */
export type Box = { top: number; left: number; right: number; bottom: number; width: number; height: number };

/** Where the reaction bar sits against its message. */
export type BarPlacement = 'beside' | 'above' | 'below';

/** The reaction bar's size: six reactions, "+" and Reply (reactions.css). */
export const BAR_SIZE = { width: 268, height: 40 };

/** The emoji picker's size (emoji-picker.css). */
export const PICKER_SIZE = { width: 344, height: 392 };

/** The room kept between a floating thing, what it points at, and the edge. */
const GAP = 8;

/**
 * Where the bar over a message goes: beside it, on the side away from the sender's avatar, when the thread has room; else above it; else below.
 *
 * @param bubble The message's box.
 * @param thread The thread's visible box.
 * @param isMine Whether the store wrote the message, whose bubbles sit on the right.
 * @returns The placement.
 */
export function barPlacement(bubble: Box, thread: Box, isMine: boolean): BarPlacement {
    const room = isMine ? bubble.left - thread.left : thread.right - bubble.right;
    if (room >= BAR_SIZE.width + GAP * 2) return 'beside';
    if (bubble.top - thread.top >= BAR_SIZE.height + GAP) return 'above';

    return 'below';
}

/**
 * Where the picker opens in the conversation pane: centred on the "+" pressed, above it when there is room, else below, always inside the pane.
 *
 * @param anchor The "+" button's box.
 * @param pane The conversation pane's box, which the picker is placed in.
 * @returns The picker's offset from the pane's top left corner.
 */
export function pickerPosition(anchor: Box, pane: Box): { top: number; left: number } {
    const centred = anchor.left - pane.left + anchor.width / 2 - PICKER_SIZE.width / 2;
    const left = clamp(centred, GAP, pane.width - PICKER_SIZE.width - GAP);
    const roomAbove = anchor.top - pane.top;
    const top = roomAbove >= PICKER_SIZE.height + GAP * 2 ? roomAbove - PICKER_SIZE.height - GAP : anchor.bottom - pane.top + GAP;

    return { top: clamp(top, GAP, pane.height - PICKER_SIZE.height - GAP), left };
}

/**
 * A number held between two bounds; the lower wins when they cross.
 *
 * @param value The number.
 * @param lowest The lower bound.
 * @param highest The upper bound.
 * @returns The number within them.
 */
function clamp(value: number, lowest: number, highest: number): number {
    return Math.max(lowest, Math.min(value, highest));
}
