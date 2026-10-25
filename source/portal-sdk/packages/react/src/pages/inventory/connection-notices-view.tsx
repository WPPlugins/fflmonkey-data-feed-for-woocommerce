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

import type { FastBoundConnection } from './fastbound';
import { everyMinutes } from './fastbound-model';
import { LargeDropNotice } from './large-drop-notice-view';
import { t } from '../../i18n/index';

type ConnectionNoticesProps = { connection: FastBoundConnection; syncEveryMinutes: number };

/**
 * What the status, the last error and a held-back drop ask of the merchant.
 *
 * @param props The connection and how often the backend syncs.
 * @returns The notices the connection's state calls for.
 */
export function ConnectionNotices({ connection, syncEveryMinutes }: ConnectionNoticesProps) {
    return (
        <>
            {connection.status === 'auth_failed' && (
                <div className="notice notice-error">
                    <p>
                        {connection.last_error ?? t('FastBound refused the account number and API key.')}{' '}
                        {t('FFL Monkey stops syncing until you save credentials FastBound accepts.')}
                    </p>
                </div>
            )}

            {connection.status === 'error' && (
                <div className="notice notice-warning">
                    <p>
                        {connection.last_error ?? t("FFL Monkey couldn't reach FastBound on the last try.")}{' '}
                        {t('It tries again {when}, and your stock here stays as it was until a sync works.', { when: everyMinutes(syncEveryMinutes) })}
                    </p>
                </div>
            )}

            {connection.summary?.large_drop_held && <LargeDropNotice />}
        </>
    );
}
