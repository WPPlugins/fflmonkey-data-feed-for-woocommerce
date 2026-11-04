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

import { createContext, useContext } from 'react';

import type { SupportMessage } from '../api';

/** What a message in the thread can do: react, open the full emoji list, be replied to, and send the reader to the message it quotes. */
export type MessageActions = {
    react: (messageId: number, emoji: string) => void;
    openPicker: (messageId: number, anchor: HTMLElement) => void;
    startReply: (message: SupportMessage) => void;
    canReply: boolean;
    jumpTo: (messageId: number) => void;
    flashedId: number | null;
    pickerMessageId: number | null;
};

/** The open conversation's message actions, for the bubbles in its thread. */
export const MessageActionsContext = createContext<MessageActions | null>(null);

/**
 * The open conversation's message actions.
 *
 * @returns The actions, or null outside a conversation, where a bubble offers none.
 */
export function useMessageActionsContext(): MessageActions | null {
    return useContext(MessageActionsContext);
}
