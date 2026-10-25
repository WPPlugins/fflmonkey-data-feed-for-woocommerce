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

import { api } from '../../redux/api';
import { useAppDispatch } from '../../redux/hooks';

import { useRefreshPortalBillingMutation } from './billing-api';
import { MIN_GAP_MS, POLL_FOR_MS, POLL_MS, stripeCatchUp, type CatchUpKind } from './stripe-catch-up';

/** When each kind was last asked, per page store, so opening Settings again inside the gap does not ask again. */
const lastAskedByStore = new WeakMap<object, Record<CatchUpKind, number>>();

/**
 * The page's record of its last asks.
 *
 * @param storeKey The page store's dispatch, which names the store.
 * @returns The record, made on first use.
 */
function lastAskedFor(storeKey: object): Record<CatchUpKind, number> {
    const known = lastAskedByStore.get(storeKey);
    if (known) return known;

    const made = { ask_stripe: 0, reload: 0 };
    lastAskedByStore.set(storeKey, made);
    return made;
}

/**
 * Keeps the plan current by itself. When the merchant comes back to this tab it asks Stripe while the plan waits on it, and
 * reads billing again otherwise; while a checkout runs it also asks at once and every POLL_MS. Answers refresh the screen
 * through the billing query; a failed ask says nothing, since nobody asked.
 *
 * @param status The Stripe billing status, or null with no subscription.
 * @returns Nothing.
 */
export function useStripeCatchUp(status: string | null): void {
    const [refresh] = useRefreshPortalBillingMutation();
    const dispatch = useAppDispatch();
    const { onReturn, poll } = stripeCatchUp(status);

    useEffect(() => {
        const lastAsked = lastAskedFor(dispatch);
        const catchUp = (kind: CatchUpKind) => {
            const now = Date.now();
            if (now - lastAsked[kind] < MIN_GAP_MS) return;

            lastAsked[kind] = now;
            if (kind === 'reload') {
                dispatch(api.util.invalidateTags([{ type: 'Billing', id: 'SELF' }]));
                return;
            }
            refresh().unwrap().catch(() => undefined);
        };
        const catchUpWhenVisible = (kind: CatchUpKind) => {
            if (document.visibilityState === 'visible') catchUp(kind);
        };
        const onFocus = () => catchUp(onReturn);
        const onVisibilityChange = () => catchUpWhenVisible(onReturn);
        const openedAt = Date.now();
        const timer = poll
            ? window.setInterval(() => {
                if (Date.now() - openedAt > POLL_FOR_MS) {
                    window.clearInterval(timer);
                    return;
                }
                catchUpWhenVisible('ask_stripe');
            }, POLL_MS)
            : undefined;

        if (poll) catchUpWhenVisible('ask_stripe');
        window.addEventListener('focus', onFocus);
        document.addEventListener('visibilitychange', onVisibilityChange);

        return () => {
            window.removeEventListener('focus', onFocus);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            if (timer !== undefined) window.clearInterval(timer);
        };
    }, [onReturn, poll, refresh, dispatch]);
}
