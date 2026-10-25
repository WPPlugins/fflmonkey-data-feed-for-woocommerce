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

import { File as FileIcon, Play } from 'lucide-react';

import type { SupportAttachment, SupportMessage } from '../api';
import { useBubble } from '../hooks/use-bubble';
import { isVideo } from '../lib/attachments';
import { attachmentMeta, longTime } from '../lib/format';
import { openOnPlainClick } from '../lib/media-link';
import { ReactionBar } from './reaction-bar';
import { Reactions } from './reactions';
import { ReplyQuote } from './reply-quote';
import { t } from '../../../i18n/index';

type BubbleProps = { message: SupportMessage; mine: boolean; onOpen: (attachmentId: number) => void; onGrow?: () => void };

/**
 * One message: the message it answers, pictures and videos filling the bubble, other files as cards, the words, and its reactions; pointed at, the bar to react or reply.
 *
 * @param props.message The message.
 * @param props.mine Whether the merchant wrote it.
 * @param props.onOpen Opens a picture or video full screen, by attachment id.
 * @param props.onGrow Called when a picture or video has loaded and the bubble grew.
 * @returns The bubble.
 */
export function Bubble({ message, mine, onOpen, onGrow }: BubbleProps) {
    const bubble = useBubble(message, mine);

    return (
        <div
            className={bubble.className}
            role="article"
            aria-label={mine ? t('Your message') : t('From FFL Monkey')}
            title={longTime(message.created_at)}
            tabIndex={bubble.actions ? 0 : undefined}
            data-message-id={message.id}
            onPointerEnter={bubble.measureBar}
            onFocus={bubble.measureBar}
        >
            {message.reply_to && <ReplyQuote quote={message.reply_to} onJump={bubble.actions?.jumpTo} />}

            {bubble.hasMedia && (
                <div className={`ffl-media-grid ffl-media-grid--${bubble.gridColumns}`}>
                    {bubble.shownMedia.map(({ attachment, moreCount }) => (
                        <Media
                            key={attachment.id}
                            attachment={attachment}
                            moreCount={moreCount}
                            onOpen={() => onOpen(attachment.id)}
                            onBroken={() => bubble.markBroken(attachment.id)}
                            onGrow={onGrow}
                        />
                    ))}
                </div>
            )}

            {(bubble.files.length > 0 || bubble.body !== '') && (
                <div className="ffl-bubble__body">
                    {bubble.files.map(attachment => (
                        <FileCard key={attachment.id} attachment={attachment} />
                    ))}
                    {bubble.body !== '' && <div className="ffl-bubble__text">{bubble.body}</div>}
                </div>
            )}

            {bubble.actions && <ReactionBar placement={bubble.barPlacement} onReact={bubble.react} onMore={bubble.openPicker} onReply={bubble.startReply} />}
            {bubble.reactions.length > 0 && <Reactions reactions={bubble.reactions} onToggle={bubble.react} />}
        </div>
    );
}

/**
 * A file that is not a picture or a video, as a card that downloads it.
 *
 * @param props.attachment The file.
 * @returns The card.
 */
function FileCard({ attachment }: { attachment: SupportAttachment }) {
    return (
        <a className="ffl-filecard" href={attachment.url} download={attachment.name} title={t('Download {name}', { name: attachment.name })}>
            <FileIcon className="ffl-icon" />
            <span className="ffl-filecard__text">
                <span className="ffl-filecard__name">{attachment.name}</span>
                <span className="ffl-filecard__meta">{attachmentMeta(attachment)}</span>
            </span>
        </a>
    );
}

type MediaProps = {
    attachment: SupportAttachment;
    moreCount: number;
    onOpen: () => void;
    onBroken: () => void;
    onGrow?: () => void;
};

/**
 * A picture or video in the grid: a link that downloads on a modified click and opens the viewer on a plain one.
 *
 * @param props.attachment The file.
 * @param props.moreCount How many more files this one stands for, shown as "+N".
 * @param props.onOpen Opens the viewer on it.
 * @param props.onBroken Called when the browser could not draw it.
 * @param props.onGrow Called once it has loaded.
 * @returns The link.
 */
function Media({ attachment, moreCount, onOpen, onBroken, onGrow }: MediaProps) {
    const showsVideo = isVideo(attachment);

    return (
        <a
            className={showsVideo ? 'ffl-media ffl-media--video' : 'ffl-media'}
            href={attachment.url}
            title={attachment.name}
            onClick={openOnPlainClick(onOpen)}
        >
            {showsVideo ? (
                <>
                    <video src={`${attachment.url}#t=0.1`} preload="metadata" muted playsInline aria-label={attachment.name} onLoadedMetadata={onGrow} onError={onBroken} />
                    <span className="ffl-media__play" aria-hidden="true">
                        <Play className="ffl-icon" />
                    </span>
                </>
            ) : (
                <img src={attachment.url} alt={attachment.name} loading="lazy" onLoad={onGrow} onError={onBroken} />
            )}
            {moreCount > 0 && <span className="ffl-media__more">+{moreCount}</span>}
        </a>
    );
}
