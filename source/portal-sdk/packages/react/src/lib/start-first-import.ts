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

import { useEffect, useRef } from 'react';

import { useHost } from '../host/context';
import { api } from '../redux/api';
import { useAppDispatch } from '../redux/hooks';

/**
 * Asks the store for a heartbeat once per mount when products are ready and its first import has not started, then refetches Home.
 *
 * @param productsReady How many products the store could import now.
 */
export function useStartFirstImport(productsReady: number): void {
    const { store } = useHost();
    const dispatch = useAppDispatch();
    const hasAsked = useRef(false);

    useEffect(() => {
        if (hasAsked.current || productsReady <= 0 || !store) return;
        if (!store.can().includes('heartbeat')) return;

        const facts = store.facts();

        if (!facts || !facts.connected || facts.sync.has_started) return;

        hasAsked.current = true;
        store
            .run('heartbeat')
            .then(() => dispatch(api.util.invalidateTags([{ type: 'Home', id: 'CURRENT' }])))
            .catch(() => undefined);
    }, [productsReady, store, dispatch]);
}
