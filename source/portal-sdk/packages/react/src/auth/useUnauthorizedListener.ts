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

import { useEffect } from 'react';

import { PORTAL_UNAUTHORIZED_EVENT } from '../lib/unauthorized-event';
import { useSessionState } from './SessionState';

/** Marks the session expired whenever the transport raises its unauthorized event. Mounted once, inside the provider. */
export function useUnauthorizedListener(): void {
    const { markExpired } = useSessionState();

    useEffect(() => {
        const handler = () => markExpired();
        window.addEventListener(PORTAL_UNAUTHORIZED_EVENT, handler);

        return () => window.removeEventListener(PORTAL_UNAUTHORIZED_EVENT, handler);
    }, [markExpired]);
}
