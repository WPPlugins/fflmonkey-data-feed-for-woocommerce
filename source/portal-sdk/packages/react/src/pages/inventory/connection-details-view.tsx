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

import type { ReactNode } from 'react';

import type { FastBoundConnection } from './fastbound';
import { asMinute, relativeTime, type ConnectionStatus, type Tone } from './fastbound-model';
import { LiveUpdatesView } from './live-updates-view';
import { StatusDot } from './status-dot-view';
import { t } from '../../i18n/index';

const TONE_TEXT: Record<Tone, string> = {
    ok: 'var(--ffl-ok-ink)',
    bad: 'var(--ffl-error)',
    warn: 'var(--ffl-warn-ink)',
    none: 'var(--ffl-text)',
};

type ConnectionDetailsViewProps = {
    connection: FastBoundConnection;
    status: ConnectionStatus;
    listing: string[];
    lines: string[];
    now: number;
    isTurningOn: boolean;
    onTurnOn: () => Promise<void>;
};

/**
 * The connection's details as a list: status, live updates, account, what is listed, when it last synced, and the last
 * sync's numbers. Live updates and what is listed show only when the backend sends them.
 *
 * @param props The connection, its status in words, what is listed, the last sync's lines, the clock, and Turn on.
 * @returns The details list.
 */
export function ConnectionDetailsView({ connection, status, listing, lines, now, isTurningOn, onTurnOn }: ConnectionDetailsViewProps) {
    const { label, tone } = status;

    return (
        <dl
            style={{
                display: 'grid',
                gridTemplateColumns: 'max-content 1fr',
                gap: '8px 24px',
                margin: '0 0 4px',
                fontSize: 13,
            }}
        >
            <Detail term="Status">
                <StatusDot tone={tone} />
                <span style={{ fontWeight: 600, color: TONE_TEXT[tone] }}>{label}</span>
            </Detail>
            {connection.live_updates && (
                <Detail term={t('Live updates')}>
                    <LiveUpdatesView
                        liveUpdates={connection.live_updates}
                        now={now}
                        isTurningOn={isTurningOn}
                        onTurnOn={onTurnOn}
                    />
                </Detail>
            )}
            <Detail term="Account">
                {connection.account_number},{' '}
                {connection.include_used ? t('new and used firearms') : t('new firearms only')}
            </Detail>
            {listing.length > 0 && (
                <Detail term={t('Listing')}>
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                        {listing.map(line => (
                            <li key={line} style={{ marginBottom: 2 }}>
                                {line}
                            </li>
                        ))}
                    </ul>
                </Detail>
            )}
            <Detail term="Last synced">
                {connection.last_success_at ? (
                    <time dateTime={connection.last_success_at} title={asMinute(connection.last_success_at)}>
                        {relativeTime(connection.last_success_at, now)}
                    </time>
                ) : (
                    t('Not yet')
                )}
            </Detail>
            {lines.length > 0 && (
                <Detail term="Last sync">
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                        {lines.map(line => (
                            <li key={line} style={{ marginBottom: 2 }}>
                                {line}
                            </li>
                        ))}
                    </ul>
                </Detail>
            )}
        </dl>
    );
}

/**
 * One term and its value in the details list.
 *
 * @param props The term and what it shows.
 * @returns The term and definition pair.
 */
function Detail({ term, children }: { term: string; children: ReactNode }) {
    return (
        <>
            <dt style={{ fontWeight: 600 }}>{term}</dt>
            <dd style={{ margin: 0 }}>{children}</dd>
        </>
    );
}
