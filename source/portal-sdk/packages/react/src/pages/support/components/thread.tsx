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

import { Check } from 'lucide-react';
import { forwardRef } from 'react';

import type { SupportThread } from '../api';
import { useThread } from '../hooks/use-thread';
import { clock, dayLabel, initials, senderName } from '../lib/format';
import { lastMessage, type ThreadItem } from '../lib/thread-items';
import { AuthorAvatar } from './author-avatar';
import { Bubble } from './bubble';
import { Viewer } from './viewer';
import { t } from '../../../i18n/index';

type ThreadProps = { ticket: SupportThread; contactName?: string; onScroll?: () => void; onGrow?: () => void };

/**
 * The conversation as bubbles: the merchant's on the right, ours on the left, with day lines and the solved line.
 *
 * @param props.ticket The ticket.
 * @param props.contactName The signed-in person's name, behind their avatar when a message carries none.
 * @param props.onScroll Called as the thread scrolls.
 * @param props.onGrow Called when a picture or video has loaded and the thread grew.
 * @param ref The scrolling element.
 * @returns The thread.
 */
export const Thread = forwardRef<HTMLDivElement, ThreadProps>(function Thread({ ticket, contactName, onScroll, onGrow }, ref) {
    const thread = useThread(ticket);

    return (
        <div className="ffl-thread" ref={ref} tabIndex={-1} onScroll={onScroll}>
            <div className="ffl-thread__in">
                {thread.entries.map(item => (
                    <ThreadEntry key={item.key} item={item} contactName={contactName} onOpen={thread.openAttachment} onGrow={onGrow} />
                ))}
                {thread.isAwaitingFirstReply && (
                    <p className="ffl-thread__promise" role="note">
                        {t('We usually reply the same business day.')}
                    </p>
                )}
            </div>
            <Viewer items={thread.viewerItems} openIndex={thread.openIndex} onClose={thread.closeViewer} />
        </div>
    );
});

type ThreadEntryProps = { item: ThreadItem; contactName?: string; onOpen: (attachmentId: number) => void; onGrow?: () => void };

/**
 * One thing in the thread: a day line, the solved line, or a sender's run of bubbles with their avatar and name.
 *
 * @param props.item The item.
 * @param props.contactName The signed-in person's name, behind their avatar when a message carries none.
 * @param props.onOpen Opens a picture or video full screen, by attachment id.
 * @param props.onGrow Called when a picture or video has loaded and the thread grew.
 * @returns The entry.
 */
function ThreadEntry({ item, contactName, onOpen, onGrow }: ThreadEntryProps) {
    if (item.kind === 'day') {
        const label = dayLabel(item.when, item.at);

        return (
            <div className="ffl-day" role="separator" aria-label={label}>
                {label}
            </div>
        );
    }

    if (item.kind === 'resolved') {
        return (
            <div className="ffl-sysline" role="note">
                <Check />
                <b>{t('Solved')}</b>
                <time>{clock(new Date(item.at).toISOString())}</time>
            </div>
        );
    }

    const last = lastMessage(item);

    return (
        <div className={item.mine ? 'ffl-group ffl-group--mine' : 'ffl-group ffl-group--theirs'}>
            <div className="ffl-group__lane">
                <AuthorAvatar isMine={item.mine} letters={initials(item.name || (item.mine ? contactName : t('FFL Monkey')))} pictureUrl={last.author_avatar_url} />
                <div className="ffl-group__stack">
                    {item.messages.map(message => (
                        <Bubble key={message.id} message={message} mine={item.mine} onOpen={onOpen} onGrow={onGrow} />
                    ))}
                </div>
            </div>
            <div className="ffl-group__meta">
                <b>{senderName(last)}</b>
                {!item.mine && <span className="ffl-group__org"> {t('FFL Monkey')}</span>} · <time dateTime={last.created_at}>{clock(last.created_at)}</time>
            </div>
        </div>
    );
}
