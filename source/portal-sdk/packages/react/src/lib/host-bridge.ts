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

import { useCallback, useEffect, useReducer } from 'react';

import type { PortalHost, StoreAction, StoreFacts, StoreSyncFacts } from '../../../core/src/index';
import { useHost } from '../host/context';
import { t } from '../i18n/index';

export type HostSyncFacts = StoreSyncFacts;
export type HostFacts = StoreFacts;

/** What running an action came to. */
export type ActionOutcome = { ok: boolean; kind: string; notice: string };

type Status = 'waiting' | 'ready' | 'unavailable';

/** The store as the screens see it through its host. */
type HostConnection = {
    facts: HostFacts | null;
    can: string[];
    status: Status;
    run: (action: string, confirm?: string) => Promise<ActionOutcome>;
};

/**
 * The store's facts, the actions it offers, and a way to run one, through `PortalHost.store`; re-renders when the host reports a change.
 *
 * @returns The facts (null while waiting), the actions, the status (`unavailable` for a host with no store), and `run`.
 */
export function useHostConnection(): HostConnection {
    const { store } = useHost();
    const [, notifyChanged] = useReducer((count: number) => count + 1, 0);

    useEffect(() => store?.subscribe(notifyChanged), [store]);

    const run = useCallback((action: string, confirm?: string) => runStoreAction(store, action, confirm), [store]);

    if (!store) {
        return { facts: null, can: [], status: 'unavailable', run };
    }

    return { facts: store.facts(), can: [...store.can()], status: store.status(), run };
}

/**
 * Runs one action on the store and reports its outcome; a store that is absent or does not answer is an error outcome, never a throw.
 *
 * @param store The host's store, or undefined.
 * @param action The action's name.
 * @param confirm The typed word, where the action asks for one.
 * @returns The outcome.
 */
async function runStoreAction(store: PortalHost['store'], action: string, confirm?: string): Promise<ActionOutcome> {
    if (!store) {
        return { ok: false, kind: 'error', notice: t('This store cannot be reached.') };
    }

    try {
        const outcome = await store.run(action as StoreAction, confirm === undefined ? undefined : { confirm });

        return { ok: outcome.ok, kind: outcome.kind, notice: outcome.notice };
    } catch {
        return { ok: false, kind: 'error', notice: t('The store did not answer. Reload this page and try again.') };
    }
}
