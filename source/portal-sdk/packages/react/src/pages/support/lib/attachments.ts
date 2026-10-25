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

/** Raster pictures, drawn in the bubble by an `<img>`. */
export const PICTURE_TYPES: ReadonlySet<string> = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

/** Videos, played in the bubble and the viewer. */
export const VIDEO_TYPES: ReadonlySet<string> = new Set(['video/mp4', 'video/quicktime', 'video/webm']);

const TEXT_EXTENSIONS = new Set(['txt', 'log', 'csv', 'json']);

/** How the viewer shows a file. */
export type PreviewKind = 'picture' | 'video' | 'pdf' | 'text' | 'file';

/** One picture or video in the thread, with the message it came on. */
export type ThreadMedia = { attachment: SupportAttachment; message: SupportMessage };

/**
 * Whether the file is a picture or a video the bubble draws itself.
 *
 * @param attachment The file.
 * @returns True for a picture or a video.
 */
export function isMedia(attachment: SupportAttachment): boolean {
    return PICTURE_TYPES.has(attachment.mime) || VIDEO_TYPES.has(attachment.mime);
}

/**
 * Whether the file is a video.
 *
 * @param attachment The file.
 * @returns True for a video.
 */
export function isVideo(attachment: SupportAttachment): boolean {
    return VIDEO_TYPES.has(attachment.mime);
}

/**
 * Every picture and video in the thread, oldest first.
 *
 * @param messages The thread's messages, in order.
 * @returns Each with the message it came on.
 */
export function threadMedia(messages: SupportMessage[]): ThreadMedia[] {
    return messages.flatMap(message =>
        message.attachments.filter(isMedia).map(attachment => ({ attachment, message })),
    );
}

/**
 * How the viewer shows a file, from its type, or its extension when it has none.
 *
 * @param mime The file's type.
 * @param name The file's name.
 * @returns The kind of preview.
 */
export function previewKind(mime: string, name: string): PreviewKind {
    const fileExtension = extension(name).toLowerCase();

    if (PICTURE_TYPES.has(mime)) return 'picture';
    if (VIDEO_TYPES.has(mime)) return 'video';
    if (mime === 'application/pdf' || fileExtension === 'pdf') return 'pdf';
    if (mime.startsWith('text/') || mime === 'application/json' || TEXT_EXTENSIONS.has(fileExtension)) return 'text';

    return 'file';
}

/**
 * The file's extension in capitals: `PDF` for `steps.pdf`.
 *
 * @param name The file's name.
 * @returns The extension, or empty for a name with none.
 */
export function extension(name: string): string {
    const match = /\.([a-z0-9]{1,4})$/i.exec(name);

    return match ? match[1].toUpperCase() : '';
}
