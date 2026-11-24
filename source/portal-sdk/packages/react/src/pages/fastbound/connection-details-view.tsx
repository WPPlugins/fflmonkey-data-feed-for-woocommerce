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

import { accountLabel } from './connection-model';
import type { FastBoundConnection } from './fastbound';
import { canTurnOnLiveUpdates } from './fastbound-model';
import { LiveUpdatesView } from './live-updates-view';
import { t } from '../../i18n/index';

type ConnectionDetailsViewProps = {
    connection: FastBoundConnection;
    /** The FastBound user live updates are set up under, or null with none. */
    userLabel: string | null;
    now: number;
    isTurningOn: boolean;
    isDisconnecting: boolean;
    editButtonRef: Ref<HTMLButtonElement>;
    onEdit: () => void;
    onTurnOn: () => Promise<void>;
    onDisconnect: () => Promise<void>;
};

/**
 * The connection's settings, a row each with its buttons at the row's end: the account with Edit and Disconnect, the
 * FastBound user, and live updates with Turn on where pressing it can help.
 *
 * @param props The connection, its user, the clock, what is in flight and the handlers.
 * @returns The rows.
 */
export function ConnectionDetailsView({
    connection,
    userLabel,
    now,
    isTurningOn,
    isDisconnecting,
    editButtonRef,
    onEdit,
    onTurnOn,
    onDisconnect,
}: ConnectionDetailsViewProps) {
    const liveUpdates = connection.live_updates;

    return (
        <table className="form-table">
            <tbody>
                <tr>
                    <th scope="row">{t('FastBound account')}</th>
                    <td>{accountLabel(connection)}</td>
                    <td className="fb-row-actions">
                        <button ref={editButtonRef} type="button" className="button" onClick={onEdit}>
                            {connection.status === 'auth_failed' ? t('Update credentials') : t('Edit')}
                        </button>
                        <button type="button" className="button-danger" onClick={() => void onDisconnect()} disabled={isDisconnecting}>
                            {t('Disconnect')}
                        </button>
                    </td>
                </tr>
                {userLabel !== null && (
                    <tr>
                        <th scope="row">{t('FastBound user')}</th>
                        <td>{userLabel}</td>
                        <td className="fb-row-actions" />
                    </tr>
                )}
                {liveUpdates && (
                    <tr>
                        <th scope="row">{t('Live updates')}</th>
                        <td>
                            <LiveUpdatesView liveUpdates={liveUpdates} now={now} />
                        </td>
                        <td className="fb-row-actions">
                            {canTurnOnLiveUpdates(liveUpdates) && (
                                <button type="button" className="button" onClick={() => void onTurnOn()} disabled={isTurningOn}>
                                    {isTurningOn ? t('Turning on…') : t('Turn on')}
                                </button>
                            )}
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
    );
}
