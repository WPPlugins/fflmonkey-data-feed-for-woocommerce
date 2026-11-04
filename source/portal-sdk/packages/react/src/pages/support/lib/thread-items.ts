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

import type { SupportMessage } from '../api';

const HOUR = 3_600_000;
const DAY = 86_400_000;

/** One thing the thread draws: a day separator, a run of bubbles from one sender, or the solved line. */
export type ThreadItem =
    | { kind: 'day'; key: string; when: 'today' | 'yesterday' | 'earlier'; at: number }
    | { kind: 'group'; key: string; mine: boolean; name: string; messages: SupportMessage[] }
    | { kind: 'resolved'; key: string; at: number };

/** A run of bubbles from one sender within an hour. */
export type ThreadGroup = Extract<ThreadItem, { kind: 'group' }>;

type Entry = { at: number; order: number; message: SupportMessage | null };

/**
 * The thread as the chat draws it: day separators, groups of bubbles, and the solved line.
 *
 * @param messages The thread's messages.
 * @param resolvedAt When the ticket was solved, or null while it is open.
 * @param now The present, for "Today" and "Yesterday".
 * @returns The items in the order they are drawn.
 */
export function threadItems(messages: SupportMessage[], resolvedAt: string | null, now: number = Date.now()): ThreadItem[] {
    const items: ThreadItem[] = [];
    const today = dayKey(now);
    const yesterday = dayKey(now - DAY);
    let currentDay: string | null = null;
    let group: ThreadGroup | null = null;
    let lastAt = 0;

    for (const entry of sortedEntries(messages, resolvedAt, now)) {
        const key = dayKey(entry.at);

        if (key !== currentDay) {
            items.push({ kind: 'day', key: `day-${key}`, when: key === today ? 'today' : key === yesterday ? 'yesterday' : 'earlier', at: entry.at });
            currentDay = key;
            group = null;
        }

        if (entry.message === null) {
            items.push({ kind: 'resolved', key: `resolved-${entry.at}`, at: entry.at });
            group = null;
            continue;
        }

        const mine = entry.message.author === 'merchant';
        const name = entry.message.author_name ?? '';

        if (group === null || group.mine !== mine || group.name !== name || entry.at - lastAt > HOUR) {
            group = { kind: 'group', key: `group-${entry.message.id}`, mine, name, messages: [] };
            items.push(group);
        }

        group.messages.push(entry.message);
        lastAt = entry.at;
    }

    return items;
}

/**
 * The newest message of a group.
 *
 * @param group The group.
 * @returns Its last message.
 */
export function lastMessage(group: ThreadGroup): SupportMessage {
    return group.messages[group.messages.length - 1];
}

/**
 * Whether a ticket is still waiting for FFL Monkey's first answer.
 *
 * @param messages The thread's messages.
 * @param isResolved Whether the ticket is solved.
 * @returns True while it is open and nobody at FFL Monkey has written on it.
 */
export function awaitsFirstReply(messages: SupportMessage[], isResolved: boolean): boolean {
    return !isResolved && messages.every(message => message.author !== 'operator');
}

/**
 * The messages and the solved line by time: a message before the solved line at the same moment, otherwise as sent.
 *
 * @param messages The thread's messages.
 * @param resolvedAt When the ticket was solved, or null while it is open.
 * @param now The present, for a solved line whose time does not parse.
 * @returns The entries in order.
 */
function sortedEntries(messages: SupportMessage[], resolvedAt: string | null, now: number): Entry[] {
    const entries: Entry[] = messages.map((message, order) => ({ at: Date.parse(message.created_at) || 0, order, message }));

    if (resolvedAt) {
        entries.push({ at: Date.parse(resolvedAt) || now, order: Number.MAX_SAFE_INTEGER, message: null });
    }

    return entries.sort((first, second) =>
        first.at - second.at
        || Number(first.message === null) - Number(second.message === null)
        || first.order - second.order,
    );
}

/**
 * The day a moment falls on, in the viewer's time zone.
 *
 * @param timestamp The moment, in epoch milliseconds.
 * @returns "2026-10-8": one key per calendar day.
 */
function dayKey(timestamp: number): string {
    const date = new Date(timestamp);

    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
