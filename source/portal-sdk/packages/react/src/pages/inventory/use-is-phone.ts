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

import { useSyncExternalStore } from 'react';

/** The width the screens treat as a phone. */
const PHONE_QUERY = '(max-width: 600px)';

/**
 * The query for a phone's width, where the browser can answer it.
 *
 * @returns The query, or null without `matchMedia`.
 */
function phoneQuery(): MediaQueryList | null {
    return typeof window.matchMedia === 'function' ? window.matchMedia(PHONE_QUERY) : null;
}

/**
 * Listens for the screen crossing a phone's width.
 *
 * @param onChange What to call when it does.
 * @returns What stops listening.
 */
function subscribe(onChange: () => void): () => void {
    const query = phoneQuery();

    query?.addEventListener('change', onChange);

    return () => query?.removeEventListener('change', onChange);
}

/**
 * Whether the screen is a phone's width, kept current when it turns or resizes.
 *
 * @returns True at a phone's width.
 */
export function useIsPhone(): boolean {
    return useSyncExternalStore(subscribe, () => phoneQuery()?.matches ?? false, () => false);
}
