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

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { NavigationType, useBlocker, type Blocker, type BlockerFunction } from 'react-router-dom';

import { useHost } from '../host/context';
import { t } from '../i18n/index';
import { routeIdForPath } from '../lib/tab-sync';
import { useConfirm } from './confirm-dialog';

/** The move the guard stopped: how it was made, and the screen it would have left. */
type BlockedMove = { action: NavigationType; from: string };

/** A ref whose value is read and written across renders. */
type Flag<T> = { current: T };

/**
 * Asks before the merchant leaves a screen with unsaved changes. A move inside the screens (a tab, a link, wp-admin's Back) asks
 * with the screens' own dialog; a reload or a click on wp-admin's own menu gets the browser's question. Needs a data router.
 *
 * Clear `isDirty` before a move the screen makes itself, such as going back to the list after a save, or that move is asked about too.
 *
 * A router keeps one blocker at a time, so a screen calls this once, with everything it could lose.
 *
 * @param isDirty Whether the screen holds changes a move would lose.
 * @param staysOnScreen Whether a move to this path keeps the changes on screen, so needs no question, as opening a modal over
 *     the same page does. A move to the same path never asks.
 */
export function useUnsavedChanges(isDirty: boolean, staysOnScreen: (pathname: string) => boolean = () => false): void {
    const isDirtyNow = useRef(isDirty);
    const staysOnScreenNow = useRef(staysOnScreen);
    const blockedMove = useRef<BlockedMove | null>(null);

    // Read by the blocker when a move starts, so a change committed just before the move (a save's own) is the one it sees.
    useLayoutEffect(() => {
        isDirtyNow.current = isDirty;
        staysOnScreenNow.current = staysOnScreen;
    });

    const shouldBlock = useCallback<BlockerFunction>(({ currentLocation, nextLocation, historyAction }) => {
        if (!isDirtyNow.current || currentLocation.pathname === nextLocation.pathname) return false;
        if (staysOnScreenNow.current(nextLocation.pathname)) return false;

        blockedMove.current = { action: historyAction, from: currentLocation.pathname };

        return true;
    }, []);

    useAskBeforeLeaving(useBlocker(shouldBlock), blockedMove);
    useWarnBeforeUnload(isDirty);
}

/**
 * While a move is held: asks, then lets it go on or stays. Staying after the host's Back (a replace, in wp-admin) puts this
 * screen back in the host's history, since the address bar has already moved.
 *
 * @param blocker The router's blocker.
 * @param blockedMove The move it holds.
 */
function useAskBeforeLeaving(blocker: Blocker, blockedMove: Flag<BlockedMove | null>): void {
    const confirm = useConfirm();
    const { navigation } = useHost();
    const latestBlocker = useRef(blocker);

    useLayoutEffect(() => {
        latestBlocker.current = blocker;
    });

    useEffect(() => {
        if (blocker.state !== 'blocked') return undefined;

        let isMounted = true;

        void confirm({
            title: t('Leave without saving?'),
            body: t('Your changes on this page will be lost.'),
            confirmLabel: t('Leave'),
            cancelLabel: t('Stay'),
            destructive: true,
            tone: 'warn',
        }).then(isLeaving => {
            const held = latestBlocker.current;

            if (!isMounted || held.state !== 'blocked') return;

            if (isLeaving) {
                held.proceed();

                return;
            }

            held.reset();

            const move = blockedMove.current;
            if (move?.action === NavigationType.Replace) navigation.moved(routeIdForPath(move.from), 'push');
        });

        return () => {
            isMounted = false;
        };
        // The question is asked once per hold; the blocker's identity changes with every render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [blocker.state]);
}

/**
 * While there are changes: the browser's own question before the page unloads, for a reload or a click on the host's own menu.
 *
 * @param isDirty Whether there are changes.
 */
function useWarnBeforeUnload(isDirty: boolean): void {
    useEffect(() => {
        if (!isDirty) return undefined;

        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            // Older Chrome and Edge ask only when this is set.
            event.returnValue = true;
        };

        window.addEventListener('beforeunload', warn);

        return () => window.removeEventListener('beforeunload', warn);
    }, [isDirty]);
}
