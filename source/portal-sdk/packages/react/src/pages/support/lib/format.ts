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

import type { SupportAttachment, SupportMessage, SupportProduct, TicketStatus } from '../api';
import { extension, type PreviewKind } from './attachments';
import { dateLocale, t } from '../../../i18n/index';

/**
 * A size in words: "12 KB", "4.2 MB".
 *
 * @param bytes The size.
 * @returns The size in the largest unit that fits.
 */
export function fileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * The initials an avatar shows: "DW" for Dana Whitfield.
 *
 * @param name The person's name, or none.
 * @returns The first and last initials, or "?" for nobody.
 */
export function initials(name: string | null | undefined): string {
    const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
    const first = parts[0]?.charAt(0) ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';

    return (first + last).toUpperCase() || '?';
}

/**
 * The time of day: "9:12 PM".
 *
 * @param isoTime The moment, in ISO 8601.
 * @returns The time in the viewer's locale, or empty for a moment that does not parse.
 */
export function clock(isoTime: string): string {
    const date = new Date(isoTime);

    return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString(dateLocale(), { hour: 'numeric', minute: '2-digit' });
}

/**
 * The date and time: "Oct 8, 2026, 9:12 PM".
 *
 * @param isoTime The moment, in ISO 8601.
 * @returns The moment in the viewer's locale, or empty for one that does not parse.
 */
export function longTime(isoTime: string): string {
    const date = new Date(isoTime);

    return Number.isNaN(date.getTime())
        ? ''
        : date.toLocaleString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

/**
 * A day separator's words: "Today", "Yesterday", or "Monday, Oct 6".
 *
 * @param when Which day it is, relative to now.
 * @param timestamp The day, in epoch milliseconds.
 * @returns The label.
 */
export function dayLabel(when: 'today' | 'yesterday' | 'earlier', timestamp: number): string {
    if (when === 'today') return t('Today');
    if (when === 'yesterday') return t('Yesterday');

    return new Date(timestamp).toLocaleDateString(dateLocale(), { weekday: 'long', month: 'short', day: 'numeric' });
}

/**
 * The product's name.
 *
 * @param product The product, or none.
 * @returns "Data Feed", "FFL Checkout", or empty.
 */
export function productLabel(product: SupportProduct | null): string {
    if (product === 'ffl_checkout') return 'FFL Checkout';
    if (product === 'data_feed') return 'Data Feed';

    return '';
}

/**
 * The ticket list's heading: the product's name when the list covers one product, else "Your tickets".
 *
 * @param products The products the list covers, none while it loads.
 * @returns "Data Feed tickets", "FFL Checkout tickets", or "Your tickets".
 */
export function inboxHeading(products: readonly SupportProduct[]): string {
    if (products.length !== 1) return t('Your tickets');

    return t('{product} tickets', { product: productLabel(products[0]) });
}

/**
 * Whose turn it is, in the merchant's words.
 *
 * @param status The ticket's status.
 * @returns The label.
 */
export function statusLabel(status: TicketStatus): string {
    if (status === 'awaiting_you') return t('FFL Monkey replied');
    if (status === 'resolved') return t('Solved');

    return t('Waiting for FFL Monkey');
}

/**
 * The class that colours a status: the merchant's turn, solved, or ours.
 *
 * @param status The ticket's status.
 * @returns The modifier class.
 */
export function statusTone(status: TicketStatus): string {
    if (status === 'awaiting_you') return 'ffl-status--you';
    if (status === 'resolved') return 'ffl-status--done';

    return 'ffl-status--them';
}

/**
 * The class modifier a tray tile takes for its kind of file.
 *
 * @param kind How the viewer shows the file.
 * @returns The modifier with its leading space, or empty for a picture.
 */
export function tileModifier(kind: PreviewKind): string {
    if (kind === 'video') return ' ffl-attachment__preview--video';
    if (kind === 'picture') return '';

    return ' ffl-attachment__preview--file';
}

/**
 * A file card's second line: "12 KB · PDF".
 *
 * @param attachment The file.
 * @returns Its size and extension, the extension left out when the name has none.
 */
export function attachmentMeta(attachment: SupportAttachment): string {
    return [fileSize(attachment.size), extension(attachment.name)].filter(Boolean).join(' · ');
}

/**
 * Who sent a message: "You" for the merchant's own, the operator's name, or FFL Monkey.
 *
 * @param message The message.
 * @returns The name.
 */
export function senderName(message: SupportMessage): string {
    return message.author === 'merchant' ? t('You') : message.author_name || t('FFL Monkey');
}
