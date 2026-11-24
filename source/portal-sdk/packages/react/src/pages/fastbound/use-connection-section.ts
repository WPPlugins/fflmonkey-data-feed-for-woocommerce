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
import { toast } from 'sonner';

import { useConfirm } from '../../shared/confirm-dialog';
import { useTick } from '../inventory/use-tick';
import {
    useDisconnectFastBoundMutation,
    useSaveFastBoundMutation,
    useSyncFastBoundMutation,
    useTurnOnFastBoundLiveUpdatesMutation,
    type FastBoundConnection,
    type SaveFastBoundBody,
} from './fastbound';
import { failureMessage, statusCodeOf } from './fastbound-errors';
import { deleteWebhookByHand, disconnectWarning, managedCount, removesWebhook } from './fastbound-model';
import { useAccountLists } from './use-account-lists';
import { useScreenLink } from './use-screen-link';
import { CLOCK_TICK_MS, type FastBoundState } from './use-fast-bound';
import { t, tn } from '../../i18n/index';

/** The two faces of a connected section: the connection, or Edit's steps. */
export type ConnectionMode = 'view' | 'edit';

/** What the section shows: the connect steps while not connected, otherwise its mode. */
export type ConnectionFace = 'connect' | ConnectionMode;

type UseConnectionSectionOptions = {
    fastBound: FastBoundState;
    /** Whether the website holds FastBound now; the account's lists are read only then. */
    isEntitled: boolean;
};

/** The route id of In-house inventory, where the rows FastBound keeps are. */
const INVENTORY_ROUTE = 'data-feed.in-house-inventory';

/**
 * The section's state: which face it shows, the account's lists, the clock, the link to In-house inventory, the save's
 * error, Sync now's note, and the save, Sync now, Turn on and Disconnect.
 *
 * @param options The connection as the page holds it, and whether the website holds FastBound.
 * @returns What the faces render and the handlers they call.
 */
export function useConnectionSection({ fastBound, isEntitled }: UseConnectionSectionOptions) {
    const { connection, isCooling, startCooldown, stopCooldown, watchLiveUpdates } = fastBound;
    const [mode, setMode] = useState<ConnectionMode>('view');
    const inventoryLink = useScreenLink(INVENTORY_ROUTE);
    const lists = useAccountLists(connection, isEntitled);
    useTick(CLOCK_TICK_MS);
    const showing: ConnectionFace = connection ? mode : 'connect';
    const editButton = useEditButtonFocus(showing);
    const saving = useSaveConnection({ connection, startCooldown });
    const syncing = useSyncNow({ isCooling, startCooldown });
    const turningOn = useTurnOnLiveUpdates(watchLiveUpdates);
    const disconnecting = useDisconnect({ connection, stopCooldown });

    const backToView = () => {
        editButton.focusWhenShown();
        saving.clearError();
        setMode('view');
    };

    const save = async (body: SaveFastBoundBody) => {
        if (await saving.save(body)) {
            backToView();
        }
    };

    return {
        showing,
        lists,
        now: Date.now(),
        inventoryLink,
        formError: saving.error,
        isSaving: saving.isSaving,
        syncNote: syncing.note,
        isSyncing: syncing.isSyncing,
        isTurningOn: turningOn.isTurningOn,
        isDisconnecting: disconnecting.isDisconnecting,
        editButtonRef: editButton.ref,
        edit: () => setMode('edit'),
        backToView,
        clearFormError: saving.clearError,
        save,
        syncNow: syncing.syncNow,
        turnOnLiveUpdates: turningOn.turnOn,
        disconnect: disconnecting.disconnect,
    };
}

/**
 * Focus for the Edit button when a form gives way to the connection face.
 *
 * @param showing The face the section shows.
 * @returns The button's ref, and a way to ask for focus once the connection face shows.
 */
function useEditButtonFocus(showing: ConnectionFace) {
    const ref = useRef<HTMLButtonElement>(null);
    const shouldFocus = useRef(false);
    const [focusRequest, setFocusRequest] = useState(0);

    // Also on each request: a first connect shows the connection face before the request is made.
    useEffect(() => {
        if (showing === 'view' && shouldFocus.current) {
            shouldFocus.current = false;
            ref.current?.focus();
        }
    }, [showing, focusRequest]);

    return {
        ref,
        focusWhenShown: () => {
            shouldFocus.current = true;
            setFocusRequest(request => request + 1);
        },
    };
}

type UseSaveConnectionOptions = {
    connection: FastBoundConnection | null;
    startCooldown: () => void;
};

/**
 * The connect or edit save, and the error the second step shows when it is refused. Once the save has answered, the
 * request is let go: the mutation hook keeps its last request, the API key in it, while this section stays mounted.
 *
 * @param options The connection (null while connecting) and the cooldown a save queues.
 * @returns The save, which answers whether it worked, whether it is out, and its error.
 */
function useSaveConnection({ connection, startCooldown }: UseSaveConnectionOptions) {
    const [save, saveState] = useSaveFastBoundMutation();
    const [error, setError] = useState<string | null>(null);
    const { isSuccess: isSaved, isError: isRefused, reset: releaseRequest } = saveState;

    // From the render that has the answer: reset() from the handler's await would be the stale one of the render
    // before the request, which holds no request to let go.
    useEffect(() => {
        if (isSaved || isRefused) {
            releaseRequest();
        }
    }, [isSaved, isRefused, releaseRequest]);

    const saveConnection = async (body: SaveFastBoundBody): Promise<boolean> => {
        const wasConnected = connection !== null;
        setError(null);

        try {
            await save(body).unwrap();
            startCooldown();
            toast.success(wasConnected ? t('FastBound settings saved.') : t('FastBound connected. The first sync has started.'));

            return true;
        } catch (refusal) {
            setError(
                failureMessage(
                    refusal,
                    wasConnected ? t('The changes could not be saved. Try again.') : t('FastBound could not be connected. Try again.'),
                ),
            );

            return false;
        }
    };

    return { save: saveConnection, isSaving: saveState.isLoading, error, clearError: () => setError(null) };
}

/**
 * Sync now, and the note the section shows when the backend refused a sync as too soon.
 *
 * @param options Whether the cooldown minute is running, and how to start it.
 * @returns The sync, whether it is out, and the note.
 */
function useSyncNow({ isCooling, startCooldown }: { isCooling: boolean; startCooldown: () => void }) {
    const [sync, syncState] = useSyncFastBoundMutation();
    const [note, setNote] = useState<string | null>(null);

    useEffect(() => {
        if (!isCooling) setNote(null);
    }, [isCooling]);

    const syncNow = async () => {
        setNote(null);

        try {
            await sync().unwrap();
            startCooldown();
            toast.success(t('Sync started. The counts here update when it finishes.'));
        } catch (refusal) {
            if (statusCodeOf(refusal) === 429) {
                startCooldown();
                setNote(failureMessage(refusal, t('FastBound synced less than a minute ago. Try again in a minute.')));

                return;
            }

            toast.error(failureMessage(refusal, 'Sync failed'));
        }
    };

    return { syncNow, isSyncing: syncState.isLoading, note };
}

/**
 * Turn on: asks the backend to set live updates up again, then reads the connection often until it has.
 *
 * @param watchLiveUpdates Starts the minute of frequent reads.
 * @returns The request, and whether it is out.
 */
function useTurnOnLiveUpdates(watchLiveUpdates: () => void) {
    const [turnOn, turnOnState] = useTurnOnFastBoundLiveUpdatesMutation();

    const turnOnLiveUpdates = async () => {
        try {
            await turnOn().unwrap();
            watchLiveUpdates();
        } catch (refusal) {
            toast.error(failureMessage(refusal, t('Live updates could not be turned on. Try again.')));
        }
    };

    return { turnOn: turnOnLiveUpdates, isTurningOn: turnOnState.isLoading };
}

type UseDisconnectOptions = {
    connection: FastBoundConnection | null;
    stopCooldown: () => void;
};

/**
 * Disconnect: asks first, saying how many rows go to 0 and that our webhook goes; the connect steps then take its place.
 *
 * @param options The connection, and how to stop the cooldown.
 * @returns The disconnect, and whether it is out.
 */
function useDisconnect({ connection, stopCooldown }: UseDisconnectOptions) {
    const [disconnect, disconnectState] = useDisconnectFastBoundMutation();
    const confirm = useConfirm();

    const disconnectFastBound = async () => {
        const isConfirmed = await confirm({
            title: t('Disconnect FastBound?'),
            body: disconnectWarning(managedCount(connection), removesWebhook(connection)),
            confirmLabel: t('Disconnect'),
            destructive: true,
        });

        if (!isConfirmed) return;

        try {
            const { zeroed, webhook_removed: webhookRemoved, webhook_name: webhookName } = await disconnect().unwrap();
            stopCooldown();
            const done =
                zeroed > 0
                    ? tn('FastBound disconnected. {count} item set to 0 in stock.', 'FastBound disconnected. {count} items set to 0 in stock.', zeroed)
                    : t('FastBound disconnected.');

            // FastBound kept our webhook: the one thing left to do, so it stays up until it is closed.
            if (webhookRemoved === false) {
                toast.warning(`${done} ${deleteWebhookByHand(webhookName)}`, { duration: Infinity });
            } else {
                toast.success(done);
            }
        } catch (refusal) {
            toast.error(failureMessage(refusal, 'Disconnect failed'));
        }
    };

    return { disconnect: disconnectFastBound, isDisconnecting: disconnectState.isLoading };
}
