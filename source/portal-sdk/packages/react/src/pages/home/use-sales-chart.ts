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

import { useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';

import type { Tip } from './chart-model';
import { DATA } from './chart-palette';
import { salesChartGeometry, slotAtX, slotTipPoint } from './sales-chart-model';
import { useBoxSize } from './use-box-size';

type SalesChartInput = {
    values: number[];
    slots: number;
    tipTitle: (index: number) => string;
    format: (value: number) => string;
};

/**
 * The sales chart's state: its box, its geometry, and the day under the pointer or the keyboard.
 *
 * @param input The values, the month's length, and how a day and a value are written.
 * @returns The box ref, the geometry, the readout, the current day and the handlers for the hit area.
 */
export function useSalesChart({ values, slots, tipTitle, format }: SalesChartInput) {
    const box = useBoxSize({ width: 300, height: 200 });
    const [tip, setTip] = useState<Tip>(null);
    const [current, setCurrent] = useState<number | null>(null);
    const geometry = salesChartGeometry(values, slots, box.size);
    const last = geometry.count - 1;

    const readSlot = (index: number, event: PointerEvent | FocusEvent | KeyboardEvent) => {
        setCurrent(index);
        setTip({ ...slotTipPoint(event, geometry, index), title: tipTitle(index), rows: [{ color: DATA, name: 'sales', value: format(values[index]) }] });
    };

    const readPointer = (event: PointerEvent<SVGRectElement>) => {
        const rect = (event.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
        const svgX = (event.clientX - rect.left) * (geometry.width / rect.width);
        readSlot(slotAtX(geometry, slots, svgX), event);
    };

    const readKey = (event: KeyboardEvent<SVGRectElement>) => {
        if (event.key === 'ArrowLeft') { readSlot(Math.max(0, (current ?? last) - 1), event); event.preventDefault(); }
        if (event.key === 'ArrowRight') { readSlot(Math.min(last, (current ?? last) + 1), event); event.preventDefault(); }
    };

    const clear = () => {
        setCurrent(null);
        setTip(null);
    };

    return {
        boxRef: box.ref,
        geometry,
        tip,
        current,
        readPointer,
        readFocused: (event: FocusEvent<SVGRectElement>) => readSlot(current ?? last, event),
        readKey,
        clear,
    };
}
