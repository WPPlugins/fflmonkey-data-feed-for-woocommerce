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

import { useCallback, useMemo, useState } from 'react';

import { useHost } from '../host/context';

/** Whether the portal session is still alive. */
export type SessionStatus = 'alive' | 'expired';

/** The session's status and the two ways to change it. */
export type SessionStateValue = {
    status: SessionStatus;
    markExpired: () => void;
    reset: () => void;
};

/**
 * `alive` until a 401 the transport could not recover from; `markExpired` tells the host once per transition, `reset` starts over.
 *
 * @returns The value the session state context holds.
 */
export function useSessionStatus(): SessionStateValue {
    const host = useHost();
    const [status, setStatus] = useState<SessionStatus>('alive');

    const markExpired = useCallback(() => {
        setStatus(previous => {
            if (previous === 'expired') return previous;
            host.auth?.lost?.();

            return 'expired';
        });
    }, [host]);

    const reset = useCallback(() => setStatus('alive'), []);

    return useMemo(() => ({ status, markExpired, reset }), [status, markExpired, reset]);
}
