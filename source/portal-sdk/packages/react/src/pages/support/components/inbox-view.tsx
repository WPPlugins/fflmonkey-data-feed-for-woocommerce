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

import { t, tx } from '../../../i18n/index';
import type { InboxState } from '../hooks/use-inbox';
import type { InboxTab, TicketRow } from '../lib/inbox-model';
import { ScreenLink } from './screen-link';

type InboxViewProps = { inbox: InboxState; isError: boolean; base: string; heading: string };

/**
 * The store's tickets as a mail list: the heading and New ticket, Open and Solved, then one row a ticket.
 *
 * @param props.inbox The inbox's state.
 * @param props.isError Whether the tickets could not be loaded.
 * @param props.base The Support screen's own path.
 * @param props.heading The list's heading.
 * @returns The inbox.
 */
export function InboxView({ inbox, isError, base, heading }: InboxViewProps) {
    return (
        <section className="ffl-inbox" aria-label={t('Your tickets')}>
            <div className="ffl-inbox__head">
                <h2>{heading}</h2>
                <ScreenLink to={`${base}/new`} className="button button-primary ffl-inbox__new">
                    {t('New ticket')}
                </ScreenLink>
            </div>

            <div className="ffl-inbox__views" role="group" aria-label={t('Tickets to show')}>
                <TabButton tab="open" label={tx('ticket list', 'Open')} inbox={inbox} />
                <TabButton tab="solved" label={tx('ticket list', 'Solved')} inbox={inbox} />
            </div>

            <nav className="ffl-inbox__rows" aria-label={t('Tickets')}>
                {isError && <p className="ffl-inbox__error">{t('Your tickets could not be loaded. Reload the page to try again.')}</p>}
                {inbox.isEmpty && (
                    <p className="ffl-inbox__empty">
                        <strong>{inbox.empty.title}</strong> {inbox.empty.line}
                    </p>
                )}
                {inbox.rows.length > 0 && (
                    <ol className="ffl-inbox__list">
                        {inbox.rows.map(row => (
                            <li key={row.code}>
                                <Ticket row={row} base={base} />
                            </li>
                        ))}
                    </ol>
                )}
            </nav>
        </section>
    );
}

type TabButtonProps = { tab: InboxTab; label: string; inbox: InboxState };

/**
 * One of the two tabs, a word with its count, underlined while shown.
 *
 * @param props.tab The tab it shows.
 * @param props.label Its name.
 * @param props.inbox The inbox's state.
 * @returns The button.
 */
function TabButton({ tab, label, inbox }: TabButtonProps) {
    return (
        <button type="button" aria-pressed={inbox.tab === tab} onClick={() => inbox.chooseTab(tab)}>
            {label}
            {inbox.isLoaded && <span className="ffl-inbox__count">{inbox.counts[tab]}</span>}
        </button>
    );
}

/**
 * One ticket: its subject and when, then who spoke last and what they said. A tan dot marks the merchant's turn.
 *
 * @param props.row The ticket as the inbox draws it.
 * @param props.base The Support screen's own path.
 * @returns The row, as a link.
 */
function Ticket({ row, base }: { row: TicketRow; base: string }) {
    return (
        <ScreenLink to={`${base}/${row.code}`} className={row.isTurn ? 'ffl-ticket is-turn' : 'ffl-ticket'} isCurrent={row.isCurrent}>
            <span className={row.isTurn ? 'ffl-ticket__mark' : 'ffl-ticket__gutter'} aria-hidden="true" />
            <span className="ffl-ticket__subject">
                {row.isTurn && <span className="ffl-inbox__hidden">{t('Your turn.')} </span>}
                {row.subject}
            </span>
            <time className="ffl-ticket__time" dateTime={row.sentAt} title={row.sentAtInFull}>
                {row.ago}
            </time>
            {(row.speaker !== null || row.snippet !== null) && (
                <span className="ffl-ticket__line">
                    {row.speaker !== null && <b>{row.speaker}</b>} {row.snippet}
                </span>
            )}
        </ScreenLink>
    );
}
