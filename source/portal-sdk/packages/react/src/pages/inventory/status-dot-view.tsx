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

import type { Tone } from './fastbound-model';

const TONE_DOT: Record<Tone, string> = {
    ok: 'var(--ffl-ok)',
    bad: 'var(--ffl-error)',
    warn: 'var(--ffl-warn)',
    none: 'var(--ffl-faint)',
};

/**
 * A round dot in the colour of the connection's state.
 *
 * @param props `tone` is the state's colour.
 * @returns The dot.
 */
export function StatusDot({ tone }: { tone: Tone }) {
    return (
        <span
            aria-hidden="true"
            style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                borderRadius: '50%',
                marginRight: 6,
                background: TONE_DOT[tone],
            }}
        />
    );
}
