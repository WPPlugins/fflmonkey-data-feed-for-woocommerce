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

import { useEffect, useState } from 'react';

import type { PortalHost, StoreReadiness } from '../../../core/src/index';
import { useHost } from '../host/context';
import { usePageVisible } from './use-page-visible';

/** How often the facts are read again while the caller asks for it. */
const POLL_MS = 30_000;

/** How long a screen waits for the first answer before drawing without it. */
const WAIT_MS = 3_000;

type ReadinessSource = NonNullable<PortalHost['readiness']>;

/** The read already out per source, so the pieces of one screen share it. */
const readsOut = new WeakMap<ReadinessSource, Promise<StoreReadiness>>();

/**
 * Asks the store, or joins the read already out.
 *
 * @param source The host's readiness.
 * @returns The answer.
 */
function readOnce(source: ReadinessSource): Promise<StoreReadiness> {
    const readOut = readsOut.get(source);

    if (readOut) return readOut;

    const read = source.read().finally(() => readsOut.delete(source));
    readsOut.set(source, read);

    return read;
}

/**
 * What the store has that lets it sell, asked of the host (`PortalHost.readiness`).
 *
 * @param shouldPoll Whether to read it again every half minute while the page is in view.
 * @returns The last answer (null until there is one, or for a host with nothing to say), and whether a first answer is still awaited.
 */
export function useStoreReadiness(shouldPoll = false): { readiness: StoreReadiness | null; isWaiting: boolean } {
    const { readiness: source } = useHost();
    const isVisible = usePageVisible();
    const [readiness, setReadiness] = useState<StoreReadiness | null>(null);
    const [isWaiting, setIsWaiting] = useState(source !== undefined);

    useEffect(() => {
        if (!source) return;

        let isLive = true;

        const read = () => {
            readOnce(source).then(
                answer => {
                    if (!isLive) return;
                    setReadiness(answer);
                    setIsWaiting(false);
                },
                () => {
                    if (isLive) setIsWaiting(false);
                },
            );
        };

        read();

        const giveUp = window.setTimeout(() => setIsWaiting(false), WAIT_MS);
        const poll = shouldPoll && isVisible ? window.setInterval(read, POLL_MS) : undefined;

        return () => {
            isLive = false;
            window.clearTimeout(giveUp);
            window.clearInterval(poll);
        };
    }, [source, shouldPoll, isVisible]);

    return { readiness, isWaiting };
}
