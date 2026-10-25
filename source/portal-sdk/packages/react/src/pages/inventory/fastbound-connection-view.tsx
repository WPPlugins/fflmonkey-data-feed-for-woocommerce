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

import type { Ref } from 'react';

import { ModalShell } from '../../shared/modal-shell';
import { ConnectionDetails } from './connection-details';
import { ConnectionNotices } from './connection-notices-view';
import type { FastBoundConnection } from './fastbound';
import { everyMinutes } from './fastbound-model';
import { t } from '../../i18n/index';

type FastBoundConnectionViewProps = {
    connection: FastBoundConnection;
    syncEveryMinutes: number;
    syncNote: string | null;
    isSyncing: boolean;
    isTurningOn: boolean;
    isDisconnecting: boolean;
    isCooling: boolean;
    editButtonRef: Ref<HTMLButtonElement>;
    onSync: () => Promise<void>;
    onEdit: () => void;
    onTurnOn: () => Promise<void>;
    onDisconnect: () => Promise<void>;
    onClose: () => void;
};

/**
 * The dialog's connection face: the status, live updates, the account, what is listed and the last sync, with Sync now, Edit and Disconnect.
 *
 * @param props The connection, the sync interval, Sync now's note, what is in flight, and the handlers.
 * @returns The dialog with the connection and its footer buttons.
 */
export function FastBoundConnectionView({
    connection,
    syncEveryMinutes,
    syncNote,
    isSyncing,
    isTurningOn,
    isDisconnecting,
    isCooling,
    editButtonRef,
    onSync,
    onEdit,
    onTurnOn,
    onDisconnect,
    onClose,
}: FastBoundConnectionViewProps) {
    const isRefused = connection.status === 'auth_failed';

    return (
        <ModalShell
            title={t('FastBound')}
            onClose={onClose}
            width={520}
            footer={
                <>
                    <button
                        type="button"
                        className="button button-primary"
                        onClick={() => void onSync()}
                        disabled={isSyncing || isCooling || isRefused}
                    >
                        {isSyncing ? t('Starting sync…') : t('Sync now')}
                    </button>
                    <button ref={editButtonRef} type="button" className="button" onClick={onEdit}>
                        {isRefused ? t('Update credentials') : t('Edit')}
                    </button>
                    <span style={{ flex: 1 }} />
                    <button
                        type="button"
                        className="button-danger"
                        onClick={() => void onDisconnect()}
                        disabled={isDisconnecting}
                    >
                        {t('Disconnect')}
                    </button>
                </>
            }
        >
            <div role="status">
                {syncNote && (
                    <div className="notice notice-info">
                        <p>{syncNote}</p>
                    </div>
                )}
            </div>

            <ConnectionNotices connection={connection} syncEveryMinutes={syncEveryMinutes} />
            <ConnectionDetails connection={connection} isTurningOn={isTurningOn} onTurnOn={onTurnOn} />

            {isCooling && !isRefused && !syncNote && (
                <p className="description" style={{ margin: '8px 0 0' }}>
                    {t('A sync just started. Sync now is back in a minute.')}
                </p>
            )}
            <p className="description" style={{ marginTop: 14 }}>
                {t('FFL Monkey syncs {when} on its own. Sync now is for when you just changed something in FastBound.', { when: everyMinutes(syncEveryMinutes) })}
            </p>
        </ModalShell>
    );
}
