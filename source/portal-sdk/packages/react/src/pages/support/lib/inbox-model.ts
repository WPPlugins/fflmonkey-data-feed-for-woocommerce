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

import { dateLocale, t } from '../../../i18n/index';
import type { SupportTicket } from '../api';
import { longTime } from './format';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Which tickets the inbox lists: the open ones or the solved ones. */
export type InboxTab = 'open' | 'solved';

/** One ticket as the inbox draws it. */
export type TicketRow = {
    code: string;
    subject: string;
    isTurn: boolean;
    isCurrent: boolean;
    sentAt: string;
    ago: string;
    sentAtInFull: string;
    speaker: string | null;
    snippet: string | null;
};

/** How many tickets each tab holds. */
export type TabCounts = Record<InboxTab, number>;

/**
 * When a ticket last moved, as short as a mail list says it: "now", "12 min", "2 h", "Yesterday", "Oct 17".
 *
 * @param isoTime The time of its last message, ISO 8601.
 * @param now The time to measure from, in milliseconds.
 * @returns The time, short.
 */
export function listTime(isoTime: string, now: number = Date.now()): string {
    const at = Date.parse(isoTime);
    const milliseconds = Math.max(0, now - at);

    if (milliseconds < MINUTE) return t('now');
    if (milliseconds < HOUR) return t('{count} min', { count: Math.floor(milliseconds / MINUTE) });
    if (milliseconds < DAY) return t('{count} h', { count: Math.floor(milliseconds / HOUR) });

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (new Date(at).toDateString() === yesterday.toDateString()) return t('Yesterday');

    return new Date(at).toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric' });
}

/**
 * Whether a ticket is solved.
 *
 * @param ticket The ticket.
 * @returns True once it is resolved.
 */
function isSolved(ticket: SupportTicket): boolean {
    return ticket.status === 'resolved';
}

/**
 * The tickets one tab lists, in the order the server sends them.
 *
 * @param tab The tab.
 * @param tickets Every ticket of the store.
 * @returns The tab's tickets.
 */
export function ticketsIn(tab: InboxTab, tickets: SupportTicket[]): SupportTicket[] {
    return tickets.filter(ticket => isSolved(ticket) === (tab === 'solved'));
}

/**
 * How many tickets are open and how many solved.
 *
 * @param tickets Every ticket of the store.
 * @returns The two counts.
 */
export function tabCounts(tickets: SupportTicket[]): TabCounts {
    const solved = tickets.filter(isSolved).length;

    return { open: tickets.length - solved, solved };
}

/**
 * The tab the inbox opens on: the solved tickets when the open ticket is one of them.
 *
 * @param tickets Every ticket of the store.
 * @param currentCode The open ticket's code, lower-cased, or null.
 * @returns The tab.
 */
export function startingTab(tickets: SupportTicket[], currentCode: string | null): InboxTab {
    const current = tickets.find(ticket => ticket.code.toLowerCase() === currentCode);

    return current !== undefined && isSolved(current) ? 'solved' : 'open';
}

/**
 * Who wrote the ticket's last message, as the merchant reads it.
 *
 * @param ticket The ticket.
 * @returns "FFL Monkey", "You", or null when the list does not say.
 */
export function speakerOf(ticket: SupportTicket): string | null {
    if (ticket.last_message_by === 'operator') return t('FFL Monkey');
    if (ticket.last_message_by === 'merchant') return t('You');

    return null;
}

/**
 * A ticket as one row of the inbox: the subject and when, who spoke last and what they said, and whether it waits for the merchant.
 *
 * @param ticket The ticket.
 * @param currentCode The open ticket's code, lower-cased, or null.
 * @param now The time to measure from, in milliseconds.
 * @returns The row.
 */
export function ticketRow(ticket: SupportTicket, currentCode: string | null, now: number = Date.now()): TicketRow {
    const code = ticket.code.toLowerCase();

    return {
        code,
        subject: ticket.subject,
        isTurn: ticket.status === 'awaiting_you',
        isCurrent: code === currentCode,
        sentAt: ticket.last_message_at,
        ago: listTime(ticket.last_message_at, now),
        sentAtInFull: longTime(ticket.last_message_at),
        speaker: speakerOf(ticket),
        snippet: ticket.snippet,
    };
}

/**
 * What an empty tab says.
 *
 * @param tab The tab.
 * @param hasTickets Whether the store has any ticket at all.
 * @returns Its title and its line.
 */
export function emptyWords(tab: InboxTab, hasTickets: boolean): { title: string; line: string } {
    const promise = t('A person at FFL Monkey answers every ticket, here and by email.');

    if (!hasTickets) return { title: t('No tickets yet.'), line: promise };
    if (tab === 'solved') return { title: t('No solved tickets yet.'), line: t('Solved tickets move here.') };

    return { title: t('No open tickets.'), line: promise };
}
