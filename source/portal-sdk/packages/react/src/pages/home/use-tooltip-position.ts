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

import { useLayoutEffect, useRef, useState } from 'react';

import { placeTooltip, type Tip } from './chart-model';

/**
 * Where the readout sits, measured after it renders so it never leaves the viewport.
 *
 * @param tip The open readout, or null.
 * @returns A ref for the readout's element and its position.
 */
export function useTooltipPosition(tip: Tip) {
    const ref = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<{ left: number; top: number }>({ left: -9999, top: -9999 });

    useLayoutEffect(() => {
        if (!tip || !ref.current) return;

        setPosition(placeTooltip(tip, ref.current.offsetWidth, ref.current.offsetHeight, window.innerWidth, window.innerHeight));
    }, [tip]);

    return { ref, position };
}
