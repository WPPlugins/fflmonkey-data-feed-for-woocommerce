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

import { useState } from 'react';

import type { SupportThread } from '../api';
import { isVideo, threadMedia } from '../lib/attachments';
import { longTime, senderName } from '../lib/format';
import { awaitsFirstReply, threadItems } from '../lib/thread-items';
import type { ViewerItem } from '../lib/viewer-item';

/**
 * The thread as the chat draws it, and its pictures and videos as viewer items with which one is open.
 *
 * @param ticket The ticket.
 * @returns The entries to draw, whether it still awaits our first answer, the viewer's items, which is open, and how to open and close it.
 */
export function useThread(ticket: SupportThread) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const media = threadMedia(ticket.messages);

    const viewerItems: ViewerItem[] = media.map(({ attachment, message }) => ({
        key: String(attachment.id),
        name: attachment.name,
        size: attachment.size,
        kind: isVideo(attachment) ? 'video' : 'picture',
        source: attachment.url,
        sender: senderName(message),
        sentAt: longTime(message.created_at),
        download: attachment.url,
    }));

    return {
        entries: threadItems(ticket.messages, ticket.status === 'resolved' ? ticket.resolved_at : null),
        isAwaitingFirstReply: awaitsFirstReply(ticket.messages, ticket.status === 'resolved'),
        viewerItems,
        openIndex,
        openAttachment: (attachmentId: number) => {
            const position = media.findIndex(entry => entry.attachment.id === attachmentId);
            setOpenIndex(position >= 0 ? position : null);
        },
        closeViewer: () => setOpenIndex(null),
    };
}
