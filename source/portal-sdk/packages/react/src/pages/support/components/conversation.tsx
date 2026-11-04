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

import { ArrowLeft, Check, Inbox as InboxIcon } from 'lucide-react';

import type { SupportThread } from '../api';
import { MessageActionsContext } from '../hooks/message-actions';
import { useConversation } from '../hooks/use-conversation';
import type { Drafts } from '../lib/draft';
import { productLabel } from '../lib/format';
import { Composer } from './composer';
import { ConversationSkeleton } from './conversation-skeleton';
import { DropZone } from './drop-zone';
import { EmojiPicker } from './emoji-picker';
import { Status } from './inbox';
import { ScreenLink } from './screen-link';
import { SolvedBar } from './solved-bar';
import { Thread } from './thread';
import { t } from '../../../i18n/index';

type ConversationProps = {
    code: string;
    base: string;
    isUnreadInList: boolean;
    drafts: Drafts;
    contactName?: string;
    onReadInList: () => void;
};

/**
 * One ticket: its header with "Mark as solved", the thread with its reactions and replies, the reply box or Reopen once it is solved, and the emoji list when open.
 *
 * @param props.code The ticket's code, as in the address.
 * @param props.base The Support screen's own path.
 * @param props.isUnreadInList Whether the inbox still shows the ticket as unread.
 * @param props.drafts The screen's drafts.
 * @param props.contactName The signed-in person's name.
 * @param props.onReadInList Called once the ticket is open, so the inbox refreshes.
 * @returns The pane, its skeleton until the ticket arrives, or a not-found notice.
 */
export function Conversation({ code, base, isUnreadInList, drafts, contactName, onReadInList }: ConversationProps) {
    const conversation = useConversation(code, drafts, isUnreadInList, onReadInList, contactName);
    const ticket = conversation.ticket;

    if (conversation.isError) return <NotFound base={base} />;
    if (!ticket) return <ConversationSkeleton />;

    return (
        <DropZone className="ffl-conv__in" isEnabled={!conversation.isSolved} onFiles={conversation.dropFiles}>
            <ConversationHead ticket={ticket} base={base} isClosing={conversation.isClosing} onSolve={() => void conversation.markSolved()} />
            {conversation.error && (
                <p className="ffl-conv__error" role="alert">
                    {conversation.error}
                </p>
            )}
            <MessageActionsContext.Provider value={conversation.messageActions}>
                <Thread ref={conversation.thread} ticket={ticket} contactName={contactName} onScroll={conversation.onScroll} onGrow={conversation.onGrow} />
            </MessageActionsContext.Provider>
            {conversation.isSolved ? (
                <SolvedBar base={base} isReopening={conversation.isReopening} onReopen={conversation.reopen} />
            ) : (
                <Composer
                    ticket={ticket}
                    drafts={drafts}
                    contactName={contactName}
                    onSent={conversation.onSent}
                    replyingTo={conversation.replyingTo}
                    onCancelReply={conversation.cancelReply}
                    shouldTakeFocus={conversation.hasReopened}
                />
            )}
            {conversation.picker && <EmojiPicker position={conversation.picker} onPick={conversation.pickReaction} onClose={conversation.closePicker} />}
        </DropZone>
    );
}

type ConversationHeadProps = { ticket: SupportThread; base: string; isClosing: boolean; onSolve: () => void };

/**
 * The ticket's header: back to the list, its subject, code, product and status, and "Mark as solved".
 *
 * @param props.ticket The ticket.
 * @param props.base The Support screen's own path.
 * @param props.isClosing Whether "Mark as solved" is on its way.
 * @param props.onSolve Asks, then marks the ticket solved.
 * @returns The header.
 */
function ConversationHead({ ticket, base, isClosing, onSolve }: ConversationHeadProps) {
    return (
        <header className="ffl-conv__head">
            <ScreenLink to={base} className="ffl-conv__back" label={t('All tickets')}>
                <ArrowLeft className="ffl-icon" />
            </ScreenLink>
            <div className="ffl-conv__title">
                <h2>{ticket.subject}</h2>
                <div className="ffl-conv__sub">
                    <code>{ticket.code}</code>
                    {ticket.product && (
                        <>
                            <span aria-hidden="true">·</span>
                            <span>{productLabel(ticket.product)}</span>
                        </>
                    )}
                    <Status status={ticket.status} unread={false} />
                </div>
            </div>
            {ticket.status !== 'resolved' && (
                <div className={isClosing ? 'ffl-conv__solve is-sending' : 'ffl-conv__solve'}>
                    <button type="button" className="button" data-tip={t('You can reopen it any time.')} data-tip-align="end" disabled={isClosing} onClick={onSolve}>
                        <Check className="ffl-icon" />
                        <span className="ffl-conv__solve-label">{t('Mark as solved')}</span>
                    </button>
                </div>
            )}
        </header>
    );
}

/**
 * The right pane for a code that is not one of this store's tickets.
 *
 * @param props.base The Support screen's own path.
 * @returns The notice.
 */
function NotFound({ base }: { base: string }) {
    return (
        <div className="ffl-conv__empty">
            <div>
                <strong>{t('That ticket was not found.')}</strong>
                <p>{t('It may belong to another store.')}</p>
                <ScreenLink to={base} className="button">
                    {t('All tickets')}
                </ScreenLink>
            </div>
        </div>
    );
}

/**
 * The right pane with nothing chosen.
 *
 * @param props.base The Support screen's own path.
 * @returns The invitation to pick or open a ticket.
 */
export function Pick({ base }: { base: string }) {
    return (
        <div className="ffl-conv__empty">
            <div>
                <span className="ffl-conv__empty-icon" aria-hidden="true">
                    <InboxIcon className="ffl-icon" />
                </span>
                <strong>{t('Pick a ticket, or open a new one')}</strong>
                <p>
                    {t('Ask about anything: a product that will not sync, a price that looks wrong, your subscription. Attach a screenshot or a screen recording if it helps.')}
                </p>
                <ScreenLink to={`${base}/new`} className="button button-primary">
                    {t('Open a ticket')}
                </ScreenLink>
            </div>
        </div>
    );
}
