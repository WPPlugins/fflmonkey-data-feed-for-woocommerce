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

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';

import { useReplySupportTicketMutation, type SupportMessage, type SupportThread } from '../api';
import { uploadsReady, type Drafts } from '../lib/draft';
import { senderName } from '../lib/format';
import { messageQuoteText } from '../lib/quote';
import { sendFailure } from '../lib/send-failure';
import { useAutosize } from './use-autosize';
import { t } from '../../../i18n/index';

/** Whether the keyboard has a Command key, for the "send" hint. */
export const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/**
 * The reply box: its draft, its files uploading, the message it answers, and sending once they are up.
 *
 * @param ticket The ticket replied to.
 * @param drafts The screen's drafts.
 * @param onSent Called once a reply was sent.
 * @param contactName The signed-in person's name, sent with the reply.
 * @param replyingTo The message the reply answers, when Reply was pressed on one.
 * @param onCancelReply Stops answering that message.
 * @returns The draft, the element refs, what can be done, the quote, the hint, and the handlers.
 */
export function useComposer(
    ticket: SupportThread,
    drafts: Drafts,
    onSent: () => void,
    contactName?: string,
    replyingTo: SupportMessage | null = null,
    onCancelReply?: () => void,
) {
    const [reply, { isLoading: isSending }] = useReplySupportTicketMutation();
    const [error, setError] = useState<string | null>(null);
    const replyBox = useRef<HTMLTextAreaElement>(null);
    const filePicker = useRef<HTMLInputElement>(null);
    const draftKey = ticket.code;
    const draft = drafts.get(draftKey);
    const isReady = uploadsReady(draft);
    const uploadingCount = draft.files.filter(file => file.state === 'uploading').length;
    const hasFailed = draft.files.some(file => file.state === 'failed');

    useAutosize(replyBox, draft.text);

    useEffect(() => {
        if (replyingTo) replyBox.current?.focus();
    }, [replyingTo]);

    const attach = (picked: FileList | File[] | null) => {
        if (!picked) return;
        setError(drafts.attach(draftKey, Array.from(picked)));
        replyBox.current?.focus();
    };

    const send = async () => {
        const text = draft.text.trim();
        if (text === '' || !isReady || isSending) return;
        if (Array.from(text).length < 2) return setError(t('A reply needs at least two characters.'));
        setError(null);

        try {
            await reply({ code: draftKey, message: text, uploads: draft.files.map(file => file.id ?? ''), contact_name: contactName, reply_to: replyingTo?.id }).unwrap();
            drafts.sent(draftKey);
            onSent();
        } catch (failure) {
            const outcome = sendFailure(failure, t('Too many messages this hour. Try again later.'), t('Not sent. Check your connection and try again.'));
            if (outcome.shouldReupload) drafts.reupload(draftKey);
            setError(outcome.message);
        }
    };

    return {
        draft,
        error,
        replyBox,
        filePicker,
        isSending,
        canSend: !isSending && draft.text.trim() !== '' && isReady,
        isReady,
        hint: composerHint(uploadingCount, hasFailed, ticket.status === 'resolved'),
        quote: replyingTo ? { name: senderName(replyingTo), text: messageQuoteText(replyingTo) } : null,
        cancelReply: () => {
            onCancelReply?.();
            replyBox.current?.focus();
        },
        attach,
        send,
        setText: (text: string) => drafts.setText(draftKey, text),
        removeFile: (fileKey: string) => drafts.remove(draftKey, fileKey),
        retryFile: (fileKey: string) => drafts.retry(draftKey, fileKey),
        onKeyDown: (event: KeyboardEvent) => {
            if (event.key === 'Escape' && replyingTo) {
                event.preventDefault();
                onCancelReply?.();
                return;
            }
            if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
            event.preventDefault();
            void send();
        },
        // A pasted screenshot attaches; pasted words stay words.
        onPaste: (event: ClipboardEvent) => {
            const pasted = Array.from(event.clipboardData?.files ?? []);
            if (pasted.length === 0) return;
            event.preventDefault();
            attach(pasted);
        },
    };
}

/**
 * The line under the reply box.
 *
 * @param uploadingCount How many files are still uploading.
 * @param hasFailed Whether a file failed to upload.
 * @param isResolved Whether the ticket is solved.
 * @returns What to say.
 */
function composerHint(uploadingCount: number, hasFailed: boolean, isResolved: boolean): string {
    if (uploadingCount === 1) return t('Uploading a file. Send once it is up.');
    if (uploadingCount > 1) return t('Uploading {count} files. Send once they are up.', { count: uploadingCount });
    if (hasFailed) return t('A file did not upload. Retry it or take it out.');
    if (isResolved) return t('Solved. Writing on it reopens it.');

    return t('FFL Monkey is emailed when you reply. Drop or paste files to attach them.');
}
