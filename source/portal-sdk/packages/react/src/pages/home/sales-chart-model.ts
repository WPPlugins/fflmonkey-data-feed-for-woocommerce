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

import type { FocusEvent, KeyboardEvent, PointerEvent } from 'react';

import { niceMax } from './chart-model';
import type { BoxSize } from './use-box-size';

/** The space around the plot, in SVG units. */
export type ChartMargin = { top: number; right: number; bottom: number; left: number };

/** Everything the sales chart's markup positions by. */
export type SalesChartGeometry = {
    width: number;
    height: number;
    margin: ChartMargin;
    plotWidth: number;
    plotHeight: number;
    /** How many days carry a value. */
    count: number;
    /** The top of the y axis. */
    max: number;
    /** The x of a day's slot. */
    xAt(index: number): number;
    /** The y of a value. */
    yAt(value: number): number;
    linePath: string;
    areaPath: string;
    /** The slots that carry an x label. */
    labelledSlots: number[];
    /** The width of the hit area, over the plotted days only. */
    hitWidth: number;
};

/**
 * The chart's geometry for a month of values in a box.
 *
 * @param values One figure per day counted so far.
 * @param slots How many days the month has.
 * @param size The box the chart is drawn in.
 * @returns The geometry.
 */
export function salesChartGeometry(values: number[], slots: number, size: BoxSize): SalesChartGeometry {
    const { width, height } = size;
    const margin = { top: 10, right: 10, bottom: 22, left: 46 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const count = values.length;
    const max = niceMax(Math.max(0, ...values));
    const xAt = (index: number) => margin.left + (slots <= 1 ? 0 : (index * plotWidth) / (slots - 1));
    const yAt = (value: number) => margin.top + plotHeight - (value / max) * plotHeight;
    const linePath = values.map((value, index) => `${index ? 'L' : 'M'}${xAt(index).toFixed(1)},${yAt(value).toFixed(1)}`).join('');

    return {
        width,
        height,
        margin,
        plotWidth,
        plotHeight,
        count,
        max,
        xAt,
        yAt,
        linePath,
        areaPath: count > 0 ? `${linePath}L${xAt(count - 1)},${margin.top + plotHeight}L${xAt(0)},${margin.top + plotHeight}Z` : '',
        labelledSlots: [0, 4, 9, 14, 19, 24, slots - 1].filter((slot, position, all) => slot < slots && all.indexOf(slot) === position),
        hitWidth: Math.max(1, xAt(count - 1) - margin.left + plotWidth / Math.max(1, slots - 1) / 2),
    };
}

/**
 * The day nearest an x in the SVG's own coordinate space, clamped to the days with a value.
 *
 * @param geometry The chart's geometry.
 * @param slots How many days the month has.
 * @param svgX The pointer's x in SVG units.
 * @returns The day's index.
 */
export function slotAtX(geometry: SalesChartGeometry, slots: number, svgX: number): number {
    return Math.max(0, Math.min(geometry.count - 1, Math.round(((svgX - geometry.margin.left) / geometry.plotWidth) * (slots - 1))));
}

/**
 * Where the readout sits for a day: at the pointer, or over the day's slot on the focused element.
 *
 * @param event The pointer, focus or key event that read the day.
 * @param geometry The chart's geometry.
 * @param index The day's index.
 * @returns Viewport coordinates.
 */
export function slotTipPoint(
    event: PointerEvent | FocusEvent | KeyboardEvent,
    geometry: SalesChartGeometry,
    index: number,
): { x: number; y: number } {
    if ('clientX' in event && event.type !== 'focus' && event.type !== 'keydown') {
        return { x: (event as PointerEvent).clientX, y: (event as PointerEvent).clientY };
    }

    const box = (event.target as Element).getBoundingClientRect();

    return { x: box.left + ((geometry.xAt(index) - geometry.margin.left) / geometry.plotWidth) * box.width, y: box.top };
}
