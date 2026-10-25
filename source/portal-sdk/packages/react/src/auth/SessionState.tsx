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

import { createContext, useContext, type ReactNode } from 'react';

import { useSessionStatus, type SessionStateValue } from './use-session-status';

export { PORTAL_UNAUTHORIZED_EVENT } from '../lib/unauthorized-event';
export type { SessionStateValue, SessionStatus } from './use-session-status';

const SessionStateContext = createContext<SessionStateValue | null>(null);

/** Holds whether the portal session is still alive for every screen below it. */
export function SessionStateProvider({ children }: { children: ReactNode }) {
    const value = useSessionStatus();

    return <SessionStateContext.Provider value={value}>{children}</SessionStateContext.Provider>;
}

/**
 * The session's status and the two ways to change it.
 *
 * @returns The context's value.
 * @throws Error Outside `<SessionStateProvider>`.
 */
export function useSessionState(): SessionStateValue {
    const value = useContext(SessionStateContext);

    if (value === null) {
        throw new Error('useSessionState must be used inside <SessionStateProvider>');
    }

    return value;
}
