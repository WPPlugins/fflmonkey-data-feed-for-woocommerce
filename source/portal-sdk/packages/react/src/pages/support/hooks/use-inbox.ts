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

import { useMemo, useState } from 'react';

import type { SupportTicketsPayload } from '../api';
import { emptyWords, startingTab, ticketRow, ticketsIn, tabCounts, type InboxTab } from '../lib/inbox-model';

/**
 * The inbox's state: which tab is shown, its rows, its counts and what it says when empty.
 *
 * @param payload The store's tickets, or none while they load.
 * @param currentCode The open ticket's code, lower-cased, or null.
 * @returns The tab, the rows to draw, the counts, the empty words and the way to switch tab.
 */
export function useInbox(payload: SupportTicketsPayload | undefined, currentCode: string | null) {
    const [chosenTab, setChosenTab] = useState<InboxTab | null>(null);
    const tickets = useMemo(() => payload?.tickets ?? [], [payload]);
    const tab = chosenTab ?? startingTab(tickets, currentCode);
    const rows = useMemo(() => ticketsIn(tab, tickets).map(ticket => ticketRow(ticket, currentCode)), [tab, tickets, currentCode]);

    return {
        tab,
        rows,
        counts: tabCounts(tickets),
        isLoaded: payload !== undefined,
        isEmpty: payload !== undefined && rows.length === 0,
        empty: emptyWords(tab, tickets.length > 0),
        chooseTab: setChosenTab,
    };
}

/** The inbox's state, as the view draws it. */
export type InboxState = ReturnType<typeof useInbox>;
