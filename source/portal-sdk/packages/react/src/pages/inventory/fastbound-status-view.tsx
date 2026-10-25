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

import type { CSSProperties, ReactNode } from 'react';

import type { FastBoundConnection } from './fastbound';
import { areLiveUpdatesOn, asMinute, everyMinutes, relativeTime, statusOfConnection } from './fastbound-model';
import { LargeDropNotice } from './large-drop-notice-view';
import { StatusDot } from './status-dot-view';
import { t, tNodes } from '../../i18n/index';

const linkButton: CSSProperties = {
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    font: 'inherit',
    color: 'var(--ffl-tan-ink)',
    textDecoration: 'underline',
};

type FastBoundStatusViewProps = {
    connection: FastBoundConnection | null;
    syncEveryMinutes: number;
    isError: boolean;
    now: number;
    onManage: () => void;
    onUpdateCredentials: () => void;
};

/**
 * The status line's markup: the load failure, the refused-credentials notice, or the line and a held-back drop's warning.
 * The line says changes arrive within a minute only while live updates are on; otherwise, the scheduled read alone.
 *
 * @param props The connection, the sync interval, the clock, and what the buttons do.
 * @returns The markup, or nothing while not connected.
 */
export function FastBoundStatusView({
    connection,
    syncEveryMinutes,
    isError,
    now,
    onManage,
    onUpdateCredentials,
}: FastBoundStatusViewProps) {
    if (isError) {
        return (
            <div className="notice notice-error">
                <p>{t('FastBound could not be loaded. Reload the page to try again.')}</p>
            </div>
        );
    }

    if (!connection) return null;

    if (connection.status === 'auth_failed') {
        return (
            <div className="notice notice-error">
                <p>
                    {connection.last_error ?? t('FastBound refused the account number and API key.')}{' '}
                    {t('FFL Monkey stops syncing until you save credentials FastBound accepts.')}
                </p>
                <p style={{ marginTop: 8 }}>
                    <button type="button" className="button" onClick={onUpdateCredentials}>
                        {t('Update credentials')}
                    </button>
                </p>
            </div>
        );
    }

    const { tone } = statusOfConnection(connection);

    return (
        <>
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                    background: '#fff',
                    border: '1px solid var(--ffl-border-strong)',
                    padding: '8px 12px',
                    margin: '0 0 12px',
                }}
            >
                <span>
                    <StatusDot tone={tone} />
                    <strong>{t('FastBound')}</strong> {statusLine(connection, syncEveryMinutes, now)}{' '}
                    <span style={{ color: 'var(--ffl-dim)' }}>
                        {areLiveUpdatesOn(connection)
                            ? t('Rows marked FastBound get updates from FastBound within a minute, and a full check {when}. Edit one here and it becomes yours.', { when: everyMinutes(syncEveryMinutes) })
                            : t('Rows marked FastBound update {when}. Edit one here and it becomes yours.', { when: everyMinutes(syncEveryMinutes) })}
                    </span>
                </span>
                <span style={{ flex: 1 }} />
                <button type="button" style={linkButton} onClick={onManage}>
                    {t('Manage')}
                </button>
            </div>

            {connection.summary?.large_drop_held && <LargeDropNotice />}
        </>
    );
}

/**
 * After "FastBound": when it last synced, or why it could not.
 *
 * @param connection The connection.
 * @param syncEveryMinutes How often the backend syncs.
 * @param now This browser's clock, in milliseconds.
 * @returns The rest of the sentence.
 */
function statusLine(connection: FastBoundConnection, syncEveryMinutes: number, now: number): ReactNode {
    const last = connection.last_success_at ? (
        <time dateTime={connection.last_success_at} title={asMinute(connection.last_success_at)}>
            {relativeTime(connection.last_success_at, now)}
        </time>
    ) : null;

    if (connection.status === 'error') {
        return (
            <>
                {t("couldn't be reached on the last try, and tries again {when}.", { when: everyMinutes(syncEveryMinutes) })}
                {last && <> {tNodes('Last synced {when}.', { when: last })}</>}
            </>
        );
    }

    return last ? <>{tNodes('last synced {when}.', { when: last })}</> : t('connected, first sync running.');
}
