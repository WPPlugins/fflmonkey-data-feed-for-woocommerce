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

import { useRef } from 'react';
import type { MouseEvent } from 'react';

/**
 * Handlers that close a modal on a click on its backdrop, and only when the press started there too.
 *
 * @param close Called for a click that began and ended on the backdrop.
 * @returns `onMouseDown` and `onClick`, to spread onto the element the browser reports the backdrop as.
 */
export function useBackdropDismiss(close: () => void) {
    const hasPressedOnBackdrop = useRef(false);

    return {
        onMouseDown: (event: MouseEvent<HTMLElement>) => {
            hasPressedOnBackdrop.current = event.target === event.currentTarget;
        },
        onClick: (event: MouseEvent<HTMLElement>) => {
            const isOutside = hasPressedOnBackdrop.current && event.target === event.currentTarget;
            hasPressedOnBackdrop.current = false;

            if (isOutside) close();
        },
    };
}
