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

import type { SupportTicketsPayload, TicketStatus } from '../api';
import { useInbox } from '../hooks/use-inbox';
import { statusLabel, statusTone } from '../lib/format';
import { InboxView } from './inbox-view';

type InboxProps = { payload: SupportTicketsPayload | undefined; isError: boolean; base: string; currentCode: string | null; heading: string };

/**
 * The store's tickets, open or solved, the ones waiting for the merchant marked.
 *
 * @param props.payload The tickets, or none while they load.
 * @param props.isError Whether they could not be loaded.
 * @param props.base The Support screen's own path.
 * @param props.currentCode The open ticket's code, lower-cased, or null.
 * @param props.heading The list's heading.
 * @returns The inbox.
 */
export function Inbox({ payload, isError, base, currentCode, heading }: InboxProps) {
    const inbox = useInbox(payload, currentCode);

    return <InboxView inbox={inbox} isError={isError} base={base} heading={heading} />;
}

/**
 * Whose turn it is: a word, with a dot only when it is the merchant's.
 *
 * @param props.status The ticket's status.
 * @param props.unread Whether the merchant has not read the latest reply.
 * @returns The badge.
 */
export function Status({ status, unread }: { status: TicketStatus; unread: boolean }) {
    return <span className={`ffl-status ${statusTone(status)}${unread ? ' is-unread' : ''}`}>{statusLabel(status)}</span>;
}
