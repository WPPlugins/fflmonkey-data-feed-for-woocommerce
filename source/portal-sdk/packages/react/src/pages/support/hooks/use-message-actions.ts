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

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { useReactToSupportMessageMutation, type SupportMessage } from '../api';
import { pickerPosition } from '../lib/placement';
import type { MessageActions } from './message-actions';
import { t } from '../../../i18n/index';

/** How long a message flashes after a quote sent the reader to it, in milliseconds. */
const FLASH_MS = 1200;

/** The emoji picker while it is open: the message it reacts to, where it sits, and the "+" that opened it. */
type OpenPicker = { messageId: number; top: number; left: number; anchor: HTMLElement };

/**
 * The open conversation's reactions and replies: reacting, the full emoji list, the message being answered, and going to a quoted message.
 *
 * @param code The ticket's code, as the conversation fetched it.
 * @param contactName The signed-in person's name, which the store's reactions go by.
 * @param thread The thread's scrolling element.
 * @param canReply Whether its messages can be answered: not while it is solved.
 * @returns The actions for the bubbles, the message being answered, the open picker, an error to show, and their handlers.
 */
export function useMessageActions(code: string, contactName: string | undefined, thread: RefObject<HTMLDivElement | null>, canReply = true) {
    const [reactToMessage] = useReactToSupportMessageMutation();
    const [replyingTo, setReplyingTo] = useState<SupportMessage | null>(null);
    const [flashedId, setFlashedId] = useState<number | null>(null);
    const [picker, setPicker] = useState<OpenPicker | null>(null);
    const [error, setError] = useState<string | null>(null);
    const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const openedPicker = useRef<OpenPicker | null>(null);
    openedPicker.current = picker;

    useEffect(() => () => clearTimeout(flashTimer.current), []);

    const react = useCallback(
        (messageId: number, emoji: string) => {
            setError(null);
            reactToMessage({ code, messageId, emoji, contact_name: contactName })
                .unwrap()
                .catch(() => setError(t('The reaction could not be saved. Try again.')));
        },
        [code, contactName, reactToMessage],
    );

    const openPicker = useCallback((messageId: number, anchor: HTMLElement) => {
        const pane = anchor.closest('.ffl-conv__in');
        if (!pane) return;
        setPicker({ messageId, anchor, ...pickerPosition(anchor.getBoundingClientRect(), pane.getBoundingClientRect()) });
    }, []);

    const jumpTo = useCallback(
        (messageId: number) => {
            const message = thread.current?.querySelector<HTMLElement>(`[data-message-id="${messageId}"]`);
            if (!message) return;
            if (typeof message.scrollIntoView === 'function') message.scrollIntoView({ block: 'center', behavior: 'smooth' });
            clearTimeout(flashTimer.current);
            setFlashedId(null);
            requestAnimationFrame(() => setFlashedId(messageId));
            flashTimer.current = setTimeout(() => setFlashedId(null), FLASH_MS);
        },
        [thread],
    );

    const pickerMessageId = picker?.messageId ?? null;
    const actions = useMemo<MessageActions>(
        () => ({ react, openPicker, startReply: setReplyingTo, canReply, jumpTo, flashedId, pickerMessageId }),
        [react, openPicker, canReply, jumpTo, flashedId, pickerMessageId],
    );

    // Back to the "+" that opened it after Escape or a choice, not after a press elsewhere.
    const closePicker = useCallback((shouldRestoreFocus: boolean) => {
        if (shouldRestoreFocus) openedPicker.current?.anchor.focus();
        setPicker(null);
    }, []);

    return {
        actions,
        replyingTo,
        picker,
        error,
        cancelReply: () => setReplyingTo(null),
        closePicker,
        pickFromPicker: (emoji: string) => {
            if (!picker) return;
            react(picker.messageId, emoji);
            closePicker(true);
        },
    };
}
