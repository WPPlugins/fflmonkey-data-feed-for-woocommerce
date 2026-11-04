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

import { useEffect, useState } from 'react';

import { useConfirm } from '../../../shared/confirm-dialog';
import { useCloseSupportTicketMutation, useGetSupportTicketQuery, useReopenSupportTicketMutation } from '../api';
import type { Drafts } from '../lib/draft';
import { useLiveUpdates } from './use-live-updates';
import { useMessageActions } from './use-message-actions';
import { useThreadScroll } from './use-thread-scroll';
import { t } from '../../../i18n/index';

/**
 * One open ticket, kept current: its thread kept on the newest message, reactions and replies on its messages, "Mark as solved" once the merchant confirms it, Reopen, and files dropped on it.
 *
 * @param code The ticket's code, as in the address.
 * @param drafts The screen's drafts.
 * @param isUnreadInList Whether the inbox still shows the ticket as unread.
 * @param onReadInList Called once the ticket is open, so the inbox refreshes.
 * @param contactName The signed-in person's name, which the store's reactions go by.
 * @returns The ticket, what is happening, the thread's ref and scroll handlers, the message actions, and the actions.
 */
export function useConversation(code: string, drafts: Drafts, isUnreadInList: boolean, onReadInList: () => void, contactName?: string) {
    const { currentData, isError } = useGetSupportTicketQuery(code, { refetchOnMountOrArgChange: true, ...useLiveUpdates() });
    const [closeTicket, { isLoading: isClosing }] = useCloseSupportTicketMutation();
    const [reopenTicket, { isLoading: isReopening }] = useReopenSupportTicketMutation();
    const [hasReopened, setHasReopened] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const confirm = useConfirm();
    const ticket = currentData?.ticket;
    const isSolved = ticket?.status === 'resolved';
    const scroll = useThreadScroll(code, ticket?.messages.length ?? 0, ticket?.status);
    const messages = useMessageActions(code, contactName, scroll.thread, !isSolved);

    useEffect(() => {
        if (ticket && isUnreadInList) onReadInList();
    }, [ticket, isUnreadInList, onReadInList]);

    return {
        ticket,
        isError: isError && ticket === undefined,
        isSolved,
        isClosing,
        isReopening,
        hasReopened,
        error: error ?? messages.error,
        thread: scroll.thread,
        onScroll: scroll.onScroll,
        onGrow: scroll.onGrow,
        messageActions: messages.actions,
        replyingTo: messages.replyingTo,
        cancelReply: messages.cancelReply,
        picker: messages.picker,
        pickReaction: messages.pickFromPicker,
        closePicker: messages.closePicker,
        onSent: () => {
            messages.cancelReply();
            scroll.scrollSmoothlyNext();
        },
        dropFiles: (files: File[]) => {
            if (ticket && !isSolved) setError(drafts.attach(ticket.code, files));
        },
        markSolved: async () => {
            if (!ticket) return;

            const isConfirmed = await confirm({
                title: t('Mark this conversation as solved?'),
                body: t('You can reopen it any time.'),
                confirmLabel: t('Mark as solved'),
                cancelLabel: t('Cancel'),
            });
            if (!isConfirmed) return;

            setError(null);
            setHasReopened(false);
            messages.cancelReply();
            scroll.scrollSmoothlyNext();
            closeTicket(ticket.code)
                .unwrap()
                .catch(() => setError(t('It could not be marked as solved. Try again.')));
        },
        reopen: () => {
            if (!ticket) return;

            setError(null);
            reopenTicket(ticket.code)
                .unwrap()
                .then(() => setHasReopened(true))
                .catch(() => setError(t('It could not be reopened. Try again.')));
        },
    };
}
