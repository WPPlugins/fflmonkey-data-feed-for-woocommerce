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

import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useConfirm } from '../../shared/confirm-dialog';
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
import type { FastBoundState } from './use-fast-bound';
import { t, tn } from '../../i18n/index';

/** The two faces of a connected dialog: the connection, or Edit's steps. */
export type FastBoundDialogMode = 'view' | 'edit';

/** What the dialog shows: the connect steps while not connected, otherwise its mode. */
export type FastBoundDialogFace = 'connect' | FastBoundDialogMode;

type UseFastBoundDialogOptions = {
    fastBound: FastBoundState;
    start: FastBoundDialogMode;
    managedItems: number | null;
    onClose: () => void;
};

/**
 * The dialog's state: which face it shows, the save's error, Sync now's note, and the save, Sync now, Turn on and Disconnect.
 *
 * @param options The connection as the page holds it, the face to open on, the page's row count, and what closing does.
 * @returns What the faces render and the handlers they call.
 */
export function useFastBoundDialog({ fastBound, start, managedItems, onClose }: UseFastBoundDialogOptions) {
    const { connection, isCooling, startCooldown, stopCooldown, watchLiveUpdates } = fastBound;
    const [mode, setMode] = useState<FastBoundDialogMode>(start);
    const formId = useId();
    const showing: FastBoundDialogFace = connection ? mode : 'connect';
    const editButton = useEditButtonFocus(showing, start);
    const saving = useSaveConnection({ connection, startCooldown });
    const syncing = useSyncNow({ isCooling, startCooldown });
    const turningOn = useTurnOnLiveUpdates(watchLiveUpdates);
    const disconnecting = useDisconnect({ connection, managedItems, stopCooldown, onClose });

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
        formId,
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
 * Focus for the Edit button when the connection face is shown: on opening, and when a form gives way to it.
 *
 * @param showing The face the dialog shows.
 * @param start The face it opened on.
 * @returns The button's ref, and a way to ask for focus once the connection face shows.
 */
function useEditButtonFocus(showing: FastBoundDialogFace, start: FastBoundDialogMode) {
    const ref = useRef<HTMLButtonElement>(null);
    const shouldFocus = useRef(start === 'view');

    useEffect(() => {
        if (showing === 'view' && shouldFocus.current) {
            shouldFocus.current = false;
            ref.current?.focus();
        }
    }, [showing]);

    return {
        ref,
        focusWhenShown: () => {
            shouldFocus.current = true;
        },
    };
}

type UseSaveConnectionOptions = {
    connection: FastBoundConnection | null;
    startCooldown: () => void;
};

/**
 * The connect or edit save, and the error the second step shows when it is refused. Once the save has answered, the
 * request is let go: the mutation hook keeps its last request, the API key in it, while this dialog stays mounted.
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
 * Sync now, and the note the dialog shows when the backend refused a sync as too soon.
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
    managedItems: number | null;
    stopCooldown: () => void;
    onClose: () => void;
};

/**
 * Disconnect: asks first, saying how many rows go to 0 and that our webhook goes, then closes the dialog.
 *
 * @param options The connection, the page's row count, how to stop the cooldown, and what closing does.
 * @returns The disconnect, and whether it is out.
 */
function useDisconnect({ connection, managedItems, stopCooldown, onClose }: UseDisconnectOptions) {
    const [disconnect, disconnectState] = useDisconnectFastBoundMutation();
    const confirm = useConfirm();

    const disconnectFastBound = async () => {
        const isConfirmed = await confirm({
            title: t('Disconnect FastBound?'),
            body: disconnectWarning(managedCount(connection, managedItems), removesWebhook(connection)),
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

            onClose();
        } catch (refusal) {
            toast.error(failureMessage(refusal, 'Disconnect failed'));
        }
    };

    return { disconnect: disconnectFastBound, isDisconnecting: disconnectState.isLoading };
}
