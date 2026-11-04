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

import { t } from '../i18n/index';

/** Where a row's action goes, in the platform's own admin. */
export type ReadyLink = { url: string; label: string };

/** One thing the store has, or has yet to do. */
export type ReadyRow = {
    key: string;
    title: string;
    detail: string;
    /** `running` is under way, with nothing for the merchant to do. */
    state: 'done' | 'running' | 'open';
    link: ReadyLink | null;
    /** A running row's thin line, as a whole percentage. */
    progress?: number;
    /** A warning under a running row's line. */
    note?: string | null;
};

type ReadyListViewProps = {
    title: string;
    rows: readonly ReadyRow[];
    /** The list's foot. */
    children: ReactNode;
};

/**
 * What the store has and what is left, ticked: the first open row carries the one primary button.
 *
 * @param props The heading, the rows and the foot.
 * @returns The list.
 */
export function ReadyListView({ title, rows, children }: ReadyListViewProps) {
    const doneCount = rows.filter(row => row.state === 'done').length;
    const firstOpen = rows.find(row => row.state === 'open');

    return (
        <section className="ready-list" aria-label={title}>
            <div className="ready-list__head">
                <h4>{title}</h4>
                <span>{t('{done} of {total} done', { done: doneCount, total: rows.length })}</span>
            </div>
            {rows.map(row => (
                <div key={row.key} className={`ready-list__row is-${row.state}`}>
                    <span className="ready-list__dot" aria-hidden="true">{row.state === 'done' ? '✓' : ''}</span>
                    <div>
                        <b>{row.title}</b>
                        <small>{row.detail}</small>
                        {row.progress !== undefined && (
                            <div className="ready-list__bar" aria-hidden="true">
                                <span style={{ width: `${row.progress}%` }} />
                            </div>
                        )}
                        {row.note && <p className="ready-list__note">{row.note}</p>}
                    </div>
                    <RowAction row={row} isPrimary={row === firstOpen} />
                </div>
            ))}
            <div className="ready-list__foot">{children}</div>
        </section>
    );
}

/**
 * A row's action: a button while the row is open, a plain link once it is not, leaving the frame on a platform that frames the screens.
 *
 * @param props The row, and whether it is the first open one.
 * @returns The action, or an empty cell.
 */
function RowAction({ row, isPrimary }: { row: ReadyRow; isPrimary: boolean }) {
    if (row.link === null) return <span />;

    const className = row.state === 'open' ? (isPrimary ? 'button button-primary' : 'button') : 'ready-list__link';

    return (
        <a className={className} href={row.link.url} target="_top">
            {row.link.label}
        </a>
    );
}
