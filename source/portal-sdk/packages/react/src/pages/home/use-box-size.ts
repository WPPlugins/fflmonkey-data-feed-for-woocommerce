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

import { useEffect, useRef, useState } from 'react';

/** A box's size in CSS pixels. */
export type BoxSize = { width: number; height: number };

/**
 * The size of the box a chart is given, followed as it resizes and never below a minimum.
 *
 * @param minimum The smallest size the chart draws at.
 * @returns A ref for the box and its current size.
 */
export function useBoxSize(minimum: BoxSize) {
    const ref = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState(minimum);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const measure = () =>
            setSize({ width: Math.max(minimum.width, element.clientWidth), height: Math.max(minimum.height, element.clientHeight) });
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);

        return () => observer.disconnect();
    }, [minimum.width, minimum.height]);

    return { ref, size };
}
