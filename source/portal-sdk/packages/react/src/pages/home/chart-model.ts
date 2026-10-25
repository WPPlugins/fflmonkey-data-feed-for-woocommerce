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

import type { FocusEvent, PointerEvent } from 'react';

/** One line of a chart's readout. */
export type TipRow = { color: string; value: string; name: string };

/** A chart's readout: where it sits, its title, its lines and a footer, or null when nothing is pointed at. */
export type Tip = { x: number; y: number; title: string; rows: TipRow[]; foot?: string } | null;

/**
 * Where a readout goes so it stays inside the viewport: below and right of the point, flipped when that overflows.
 *
 * @param tip The open readout.
 * @param width The readout's rendered width.
 * @param height The readout's rendered height.
 * @param viewportWidth The window's inner width.
 * @param viewportHeight The window's inner height.
 * @returns The readout's offset from the viewport's top left corner.
 */
export function placeTooltip(
    tip: NonNullable<Tip>,
    width: number,
    height: number,
    viewportWidth: number,
    viewportHeight: number,
): { left: number; top: number } {
    let left = tip.x + 14;
    let top = tip.y + 14;

    if (left + width > viewportWidth - 8) left = tip.x - width - 14;
    if (top + height > viewportHeight - 8) top = tip.y - height - 14;

    return { left, top };
}

/**
 * Where a readout should sit for an event: at the pointer, or over the middle top of a focused element.
 *
 * @param event The pointer or focus event.
 * @returns Viewport coordinates.
 */
export function pointFrom(event: PointerEvent | FocusEvent): { x: number; y: number } {
    if ('clientX' in event && event.type !== 'focus') return { x: event.clientX, y: event.clientY };

    const box = (event.target as Element).getBoundingClientRect();

    return { x: box.left + box.width / 2, y: box.top };
}

/**
 * The top of a y axis: the largest value rounded up to a tidy step, in four divisions.
 *
 * @param value The largest value plotted.
 * @returns The axis maximum.
 */
export function niceMax(value: number): number {
    if (value <= 0) return 4;

    const raw = value / 4;
    const power = Math.pow(10, Math.floor(Math.log10(raw)));
    const mantissa = raw / power;

    return (mantissa <= 1 ? 1 : mantissa <= 2 ? 2 : mantissa <= 2.5 ? 2.5 : mantissa <= 5 ? 5 : 10) * power * 4;
}

/**
 * An amount as an axis tick: "$480", "$1.2K", "$48K", "$1.5M".
 *
 * @param value The amount.
 * @returns The compact label.
 */
export function compactMoney(value: number): string {
    if (value >= 1e6) return `$${(value / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(value >= 1e4 ? 0 : 1).replace(/\.0$/, '')}K`;

    return `$${Math.round(value)}`;
}
