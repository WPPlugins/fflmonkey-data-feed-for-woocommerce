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

import http from '../../lib/axios';
import { api } from '../../redux/api';
import { toggleOwnReaction } from './lib/reactions';

/** Which licence a ticket is about. */
export type SupportProduct = 'data_feed' | 'ffl_checkout';

/** Whose turn it is, from the merchant's side. */
export type TicketStatus = 'awaiting_you' | 'awaiting_them' | 'resolved';

/** One row of the store's tickets. */
export type SupportTicket = {
    id: number;
    code: string;
    subject: string;
    status: TicketStatus;
    unread: boolean;
    created_at: string;
    last_message_at: string;
    last_message_by: 'merchant' | 'operator' | null;
    resolved_at: string | null;
    message_count: number;
    snippet: string | null;
    product: SupportProduct | null;
};

/** A file on a message; `url` is a signed link the browser loads without the token. */
export type SupportAttachment = { id: number; name: string; size: number; mime: string; url: string };

/** The message a reply answers, as the reply quotes it: who wrote it and its first line. */
export type SupportReplyQuote = { id: number; author: 'merchant' | 'operator'; author_name: string | null; snippet: string };

/** One person behind a reaction; `is_you` is the store's own side. */
export type SupportReactor = { name: string | null; side: 'merchant' | 'operator'; is_you: boolean };

/** One emoji on a message: how many put it there, who, and whether the store did. */
export type SupportReaction = { emoji: string; count: number; is_yours: boolean; reactors: SupportReactor[] };

/** One message in a ticket, from either side. */
export type SupportMessage = {
    id: number;
    author: 'merchant' | 'operator';
    author_name: string | null;
    author_avatar_url?: string | null;
    body: string;
    created_at: string;
    attachments: SupportAttachment[];
    reply_to?: SupportReplyQuote | null;
    reactions?: SupportReaction[];
};

/** A message's reactions after one was put on or taken off. */
export type SupportReactionsPayload = { message_id: number; reactions: SupportReaction[] };

/** The store's reaction on one message: the ticket as the screen addresses it, the message, the emoji. */
export type ReactToMessage = { code: string; messageId: number; emoji: string; contact_name?: string };

/** A ticket with its messages and the person it answers to. */
export type SupportThread = SupportTicket & {
    contact_name: string | null;
    contact_email: string | null;
    messages: SupportMessage[];
};

/** The store's tickets, how many await the merchant, and which products it holds. */
export type SupportTicketsPayload = {
    tickets: SupportTicket[];
    awaiting_you: number;
    products: SupportProduct[];
};

/** What opens a ticket: the words, the uploads' ids, and what the host knows about the person and the store. */
export type OpenTicket = {
    product: SupportProduct | null;
    subject: string;
    message: string;
    uploads: string[];
    contact_name?: string;
    contact_email?: string;
    plugin_version?: string;
    platform_version?: string;
    context?: { woocommerce?: string; php?: string; site_url?: string };
};

const supportApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        /** The store's tickets. */
        getSupportTickets: build.query<SupportTicketsPayload, void>({
            query: () => ({ url: '/support/tickets' }),
            providesTags: [{ type: 'Support', id: 'LIST' }],
        }),

        /** One ticket with its messages. */
        getSupportTicket: build.query<{ ticket: SupportThread }, string>({
            query: code => ({ url: `/support/tickets/${encodeURIComponent(code)}` }),
            providesTags: (_result, _error, code) => [{ type: 'Support', id: code.toUpperCase() }],
        }),

        /** Opens a ticket; the list refetches. */
        openSupportTicket: build.mutation<{ ticket: SupportThread }, OpenTicket>({
            query: body => ({ url: '/support/tickets', method: 'POST', data: body }),
            invalidatesTags: [{ type: 'Support', id: 'LIST' }],
        }),

        /** Replies on a ticket, to one of its messages when `reply_to` names it; the ticket and the list refetch. */
        replySupportTicket: build.mutation<{ ticket: SupportThread }, { code: string; message: string; uploads: string[]; contact_name?: string; reply_to?: number }>({
            query: ({ code, ...body }) => ({ url: `/support/tickets/${encodeURIComponent(code)}/messages`, method: 'POST', data: body }),
            invalidatesTags: (_result, _error, { code }) => [
                { type: 'Support', id: code.toUpperCase() },
                { type: 'Support', id: 'LIST' },
            ],
        }),

        /** Puts the store's reaction on a message or takes it off: shown at once, then settled by the answer. */
        reactToSupportMessage: build.mutation<SupportReactionsPayload, ReactToMessage>({
            query: ({ code, messageId, emoji, contact_name }) => ({
                url: `/support/tickets/${encodeURIComponent(code)}/messages/${messageId}/reactions`,
                method: 'POST',
                data: { emoji, contact_name },
            }),
            async onQueryStarted({ code, messageId, emoji, contact_name }, { dispatch, queryFulfilled }) {
                const patch = dispatch(
                    supportApi.util.updateQueryData('getSupportTicket', code, draft => {
                        const message = draft.ticket.messages.find(candidate => candidate.id === messageId);
                        if (message) message.reactions = toggleOwnReaction(message.reactions ?? [], emoji, contact_name ?? null);
                    }),
                );

                try {
                    const { data } = await queryFulfilled;
                    dispatch(
                        supportApi.util.updateQueryData('getSupportTicket', code, draft => {
                            const message = draft.ticket.messages.find(candidate => candidate.id === data.message_id);
                            if (message) message.reactions = data.reactions;
                        }),
                    );
                } catch {
                    patch.undo();
                }
            },
        }),

        /** Marks a ticket solved; the ticket and the list refetch. */
        closeSupportTicket: build.mutation<{ ticket: SupportThread }, string>({
            query: code => ({ url: `/support/tickets/${encodeURIComponent(code)}/close`, method: 'POST' }),
            invalidatesTags: (_result, _error, code) => [
                { type: 'Support', id: code.toUpperCase() },
                { type: 'Support', id: 'LIST' },
            ],
        }),

        /** Opens a solved ticket again; the ticket and the list refetch. */
        reopenSupportTicket: build.mutation<{ ticket: SupportThread }, string>({
            query: code => ({ url: `/support/tickets/${encodeURIComponent(code)}/reopen`, method: 'POST' }),
            invalidatesTags: (_result, _error, code) => [
                { type: 'Support', id: code.toUpperCase() },
                { type: 'Support', id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetSupportTicketsQuery,
    useGetSupportTicketQuery,
    useOpenSupportTicketMutation,
    useReplySupportTicketMutation,
    useReactToSupportMessageMutation,
    useCloseSupportTicketMutation,
    useReopenSupportTicketMutation,
} = supportApi;

/**
 * Uploads one file before its message is sent, reporting progress.
 *
 * @param file The file.
 * @param signal Aborts the upload.
 * @param onProgress Called with the fraction uploaded, 0 to 1.
 * @returns The upload's id, which the message names.
 */
export async function uploadSupportFile(file: File, signal: AbortSignal, onProgress: (fraction: number) => void): Promise<string> {
    const data = new FormData();
    data.append('file', file);
    const response = await http<{ upload: { id: string } }>({
        url: '/support/uploads',
        method: 'POST',
        data,
        signal,
        onUploadProgress: progressEvent => onProgress(progressEvent.total ? progressEvent.loaded / progressEvent.total : 0),
    });
    return response.data.upload.id;
}

/**
 * Takes an uploaded file back out; a failure is ignored.
 *
 * @param id The upload's id.
 */
export function discardSupportUpload(id: string): void {
    http({ url: `/support/uploads/${id}`, method: 'DELETE' }).catch(() => undefined);
}
