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

import { accountLabel } from './connection-model';
import { ConnectionHeadingView } from './connection-heading-view';
import type { FastBoundConnection } from './fastbound';
import { t } from '../../i18n/index';

type KeptConnectionViewProps = {
    connection: FastBoundConnection;
    syncEveryMinutes: number;
    isDisconnecting: boolean;
    onDisconnect: () => Promise<void>;
};

/**
 * The connection while a payment stops FastBound: kept for when it is paid, and Disconnect, which always works.
 *
 * @param props The connection, how often the backend reads FastBound, and Disconnect with whether it is out.
 * @returns The connection's heading and its one row.
 */
export function KeptConnectionView({ connection, syncEveryMinutes, isDisconnecting, onDisconnect }: KeptConnectionViewProps) {
    return (
        <>
            <ConnectionHeadingView title={t('Connection')} syncEveryMinutes={syncEveryMinutes} />
            <table className="form-table">
                <tbody>
                    <tr>
                        <th scope="row">{t('FastBound account')}</th>
                        <td>
                            {accountLabel(connection)}
                            <p className="description">{t('It stays connected, so nothing needs setting up again when FastBound is on.')}</p>
                        </td>
                        <td className="fb-row-actions">
                            <button type="button" className="button-danger" onClick={() => void onDisconnect()} disabled={isDisconnecting}>
                                {t('Disconnect')}
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </>
    );
}

/**
 * Under the plan card: the connection still saved, and Disconnect, which works without the add-on.
 *
 * @param props Disconnect, and whether it is out.
 * @returns The line.
 */
export function KeptLineView({ isDisconnecting, onDisconnect }: Pick<KeptConnectionViewProps, 'isDisconnecting' | 'onDisconnect'>) {
    return (
        <p className="fb-kept">
            {t('FastBound is still connected.')}
            <button type="button" className="button-danger" onClick={() => void onDisconnect()} disabled={isDisconnecting}>
                {t('Disconnect')}
            </button>
        </p>
    );
}
