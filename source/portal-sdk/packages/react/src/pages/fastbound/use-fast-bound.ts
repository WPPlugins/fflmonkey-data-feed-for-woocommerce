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

import { useEffect, useRef, useState } from 'react';

import { useGetFastBoundQuery, type FastBoundConnection, type FastBoundPayload } from './fastbound';

/** How long Sync now stays off after a sync is queued. */
const SYNC_COOLDOWN_MS = 60_000;

/** How often the connection is read again while a sync just queued may land. */
export const SYNC_POLL_MS = 5_000;

/** How often the connection is read again the rest of the time it is connected. */
export const CONNECTED_POLL_MS = 60_000;

/** How long the connection is read every SYNC_POLL_MS after Turn on, so "Turning on…" gives way to what came of it. */
export const LIVE_UPDATES_WATCH_MS = 60_000;

/** How often "last synced 2 minutes ago" is worked out again. */
export const CLOCK_TICK_MS = 30_000;

/** The connection as the page holds it, shared by its parts. */
export type FastBoundState = {
    data: FastBoundPayload | undefined;
    connection: FastBoundConnection | null;
    syncEveryMinutes: number;
    isError: boolean;
    isCooling: boolean;
    startCooldown: () => void;
    stopCooldown: () => void;
    /** Read the connection every SYNC_POLL_MS for LIVE_UPDATES_WATCH_MS: live updates were just asked to turn on. */
    watchLiveUpdates: () => void;
};

/**
 * The page's read of the FastBound connection, polled while a sync may land or live updates may turn on, and while connected.
 *
 * @returns The connection, its polling state, the Sync now cooldown and the watch after Turn on.
 */
export function useFastBound(): FastBoundState {
    const cooldown = useSyncCooldown();
    const liveUpdatesWatch = useLiveUpdatesWatch();
    const [isConnectedNow, setIsConnectedNow] = useState(false);
    const { currentData, isError } = useGetFastBoundQuery(undefined, {
        pollingInterval:
            cooldown.isCooling || liveUpdatesWatch.isWatching ? SYNC_POLL_MS : isConnectedNow ? CONNECTED_POLL_MS : 0,
    });

    const connection = currentData?.connected ? currentData.connection : null;
    useEffect(() => setIsConnectedNow(connection !== null), [connection]);

    return {
        data: currentData,
        connection,
        syncEveryMinutes: currentData?.sync_every_minutes ?? 5,
        isError: isError && !currentData,
        isCooling: cooldown.isCooling,
        startCooldown: cooldown.start,
        stopCooldown: cooldown.stop,
        watchLiveUpdates: liveUpdatesWatch.start,
    };
}

/**
 * The minute Sync now stays off after a sync is queued.
 *
 * @returns Whether the minute is running, and how to start or stop it.
 */
function useSyncCooldown() {
    const [isCooling, setIsCooling] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const start = () => {
        setIsCooling(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setIsCooling(false), SYNC_COOLDOWN_MS);
    };

    const stop = () => {
        clearTimeout(timer.current);
        setIsCooling(false);
    };

    return { isCooling, start, stop };
}

/**
 * The minute after Turn on, while the backend's queue sets live updates up; bounded, so a job that never runs does not
 * keep the page asking every five seconds.
 *
 * @returns Whether the minute is running, and how to start it.
 */
function useLiveUpdatesWatch() {
    const [isWatching, setIsWatching] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const start = () => {
        setIsWatching(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setIsWatching(false), LIVE_UPDATES_WATCH_MS);
    };

    return { isWatching, start };
}
