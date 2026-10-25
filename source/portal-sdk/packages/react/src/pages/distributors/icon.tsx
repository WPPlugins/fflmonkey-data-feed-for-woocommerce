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

import type { ReactNode } from 'react';

/** The page's icons. */
export type IconName = 'plug' | 'edit' | 'power' | 'eye' | 'eye-off' | 'close' | 'alert';

/** Each icon's paths, drawn on a 16 by 16 grid. */
const PATHS: Record<IconName, ReactNode> = {
    plug: <path d="M6 1.5v3M10 1.5v3M3.5 4.5h9v2.5a4.5 4.5 0 01-9 0zM8 11.5v3" />,
    edit: <path d="M10.5 2.5l3 3-8 8h-3v-3z M9 4l3 3" />,
    power: <path d="M8 1.5v6M4.6 3.8a5.5 5.5 0 106.8 0" />,
    eye: (
        <>
            <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8 12.1 12.5 8 12.5 1.5 8 1.5 8z" />
            <circle cx="8" cy="8" r="2" />
        </>
    ),
    'eye-off': <path d="M2 2l12 12M6.6 3.7A6.8 6.8 0 018 3.5c4.1 0 6.5 4.5 6.5 4.5a11 11 0 01-2 2.6M4.3 4.9A11 11 0 001.5 8s2.4 4.5 6.5 4.5a6.6 6.6 0 003-.7M6.6 6.6a2 2 0 002.8 2.8" />,
    close: <path d="M4 4l8 8M12 4l-8 8" />,
    alert: <path d="M8 1.8l6.6 12H1.4zM8 6.5v3.2M8 11.6v.4" />,
};

/**
 * One of the page's icons, drawn in currentColor so it takes the text colour.
 *
 * @param props      The icon's props.
 * @param props.name Which icon.
 * @returns The SVG.
 */
export function Icon({ name }: { name: IconName }) {
    return (
        <svg className="dist-icon" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
            {PATHS[name]}
        </svg>
    );
}
