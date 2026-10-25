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

import { ConnectionFlow } from './connection-flow';
import { FastBoundConnectionView } from './fastbound-connection-view';
import type { FastBoundState } from './use-fast-bound';
import { useFastBoundDialog, type FastBoundDialogMode } from './use-fast-bound-dialog';

export { CLOCK_TICK_MS, CONNECTED_POLL_MS, LIVE_UPDATES_WATCH_MS, SYNC_POLL_MS } from './use-fast-bound';
export { disconnectWarning, relativeTime } from './fastbound-model';

type FastBoundDialogProps = {
    fastBound: FastBoundState;
    start?: FastBoundDialogMode;
    managedItems: number | null;
    onClose: () => void;
};

/**
 * Connecting and managing FastBound, in one dialog: the connect steps, or the connection with Edit's steps in its place.
 *
 * @param props The connection as the page holds it, the face to open on, the page's count of FastBound rows, and what closing does.
 * @returns The dialog, or nothing until the connection has been read.
 */
export function FastBoundDialog({ fastBound, start = 'view', managedItems, onClose }: FastBoundDialogProps) {
    const dialog = useFastBoundDialog({ fastBound, start, managedItems, onClose });
    const { data, connection, syncEveryMinutes, isCooling } = fastBound;

    if (!data) return null;

    if (dialog.showing !== 'view') {
        return (
            <ConnectionFlow
                key={dialog.showing}
                face={dialog.showing}
                editing={dialog.showing === 'edit' ? connection! : undefined}
                docsUrl={data.docs_url}
                syncEveryMinutes={syncEveryMinutes}
                formId={dialog.formId}
                saveError={dialog.formError}
                isSaving={dialog.isSaving}
                onSave={dialog.save}
                onClearSaveError={dialog.clearFormError}
                onBackToView={dialog.backToView}
                onClose={onClose}
            />
        );
    }

    return (
        <FastBoundConnectionView
            connection={connection!}
            syncEveryMinutes={syncEveryMinutes}
            syncNote={dialog.syncNote}
            isSyncing={dialog.isSyncing}
            isTurningOn={dialog.isTurningOn}
            isDisconnecting={dialog.isDisconnecting}
            isCooling={isCooling}
            editButtonRef={dialog.editButtonRef}
            onSync={dialog.syncNow}
            onEdit={dialog.edit}
            onTurnOn={dialog.turnOnLiveUpdates}
            onDisconnect={dialog.disconnect}
            onClose={onClose}
        />
    );
}
