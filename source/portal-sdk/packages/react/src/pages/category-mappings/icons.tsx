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

/** The screen's line icons: a 24-unit box, round caps, a 1.9 stroke in the text colour. */
const SHAPES = {
    caret: <path d="m6 9 6 6 6-6" />,
    next: <path d="M5 12h14M13 6l6 6-6 6" />,
    back: <path d="M19 12H5M11 6l-6 6 6 6" />,
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </>
    ),
    check: <path d="m5 12.5 4.5 4.5L19 7" />,
    folder: <path d="M3 6h6l2 2h10v11H3z" />,
    switchOn: (
        <>
            <rect width="20" height="12" x="2" y="6" rx="6" />
            <circle cx="16" cy="12" r="2" />
        </>
    ),
    switchOff: (
        <>
            <rect width="20" height="12" x="2" y="6" rx="6" />
            <circle cx="8" cy="12" r="2" />
        </>
    ),
} as const;

/** One of the screen's icons, by name. */
export function Icon({ name }: { name: keyof typeof SHAPES }) {
    return (
        <svg
            className="cm-i"
            width={14}
            height={14}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            {SHAPES[name]}
        </svg>
    );
}
