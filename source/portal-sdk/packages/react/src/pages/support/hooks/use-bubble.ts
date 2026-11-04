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

import type { SupportAttachment, SupportMessage } from '../api';
import { isMedia } from '../lib/attachments';
import { useMessageActionsContext } from './message-actions';
import { useBarPlacement } from './use-bar-placement';
import { useBrokenMedia } from './use-broken-media';

/** How many pictures and videos a bubble draws; the rest are counted on the last one. */
const MEDIA_SHOWN = 4;

/** One picture or video drawn in a bubble, with how many more it stands for. */
export type ShownMedia = { attachment: SupportAttachment; moreCount: number };

/**
 * What a bubble shows: the pictures and videos the browser can draw, the rest as file cards, the words, and its reactions; and what it can do.
 *
 * @param message The message.
 * @param isMine Whether the store wrote it.
 * @returns Its class, media grid, other files, trimmed body and reactions, a way to mark a picture or video as broken, and its reaction bar's placement and actions.
 */
export function useBubble(message: SupportMessage, isMine: boolean) {
    const brokenMedia = useBrokenMedia();
    const actions = useMessageActionsContext();
    const bar = useBarPlacement(isMine);
    const media = message.attachments.filter(attachment => isMedia(attachment) && !brokenMedia.isBroken(attachment.id));
    const reactions = message.reactions ?? [];

    return {
        className: bubbleClass(media.length > 0, reactions.length > 0, actions?.flashedId === message.id, actions?.pickerMessageId === message.id),
        actions,
        reactions,
        barPlacement: bar.placement,
        measureBar: actions ? bar.measure : undefined,
        react: (emoji: string) => actions?.react(message.id, emoji),
        openPicker: (anchor: HTMLElement) => actions?.openPicker(message.id, anchor),
        startReply: actions?.canReply ? () => actions.startReply(message) : undefined,
        hasMedia: media.length > 0,
        gridColumns: Math.min(media.length, MEDIA_SHOWN),
        shownMedia: media.slice(0, MEDIA_SHOWN).map<ShownMedia>((attachment, position) => ({
            attachment,
            moreCount: position === MEDIA_SHOWN - 1 ? Math.max(media.length - MEDIA_SHOWN, 0) : 0,
        })),
        files: message.attachments.filter(attachment => !isMedia(attachment) || brokenMedia.isBroken(attachment.id)),
        body: message.body.trim(),
        markBroken: brokenMedia.markBroken,
    };
}

/**
 * A bubble's classes: with pictures or videos, with reactions on its corner, flashing after a quote led to it, its bar held open while its emoji list is.
 *
 * @param hasMedia Whether it shows pictures or videos.
 * @param hasReactions Whether it has reactions.
 * @param isFlashing Whether a quote just led to it.
 * @param isPicking Whether its emoji list is open.
 * @returns The class names.
 */
function bubbleClass(hasMedia: boolean, hasReactions: boolean, isFlashing: boolean, isPicking: boolean): string {
    return [
        'ffl-bubble',
        hasMedia && 'ffl-bubble--media',
        hasReactions && 'has-reactions',
        isFlashing && 'is-flashing',
        isPicking && 'is-picking',
    ].filter(Boolean).join(' ');
}
