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

import { t } from '../../../i18n/index';

/** Which files a message may carry, checked again by the server. */
export const ACCEPT = '.jpg,.jpeg,.png,.gif,.webp,.mp4,.mov,.webm,.pdf,.txt,.log,.csv,.json,.zip,.xlsx,.xls,.xlsm,.xlsb';

/** How many files one message may carry. */
export const MAX_FILES = 5;

/** The largest file a message may carry. */
export const MAX_BYTES = 50 * 1024 * 1024;

const EXTENSIONS = new Set(ACCEPT.split(',').map(entry => entry.slice(1)));

const TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'video/mp4',
    'video/quicktime',
    'video/webm',
    'application/pdf',
    'text/plain',
    'text/csv',
    'application/json',
    'application/zip',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'application/vnd.ms-excel.sheet.macroEnabled.12',
    'application/vnd.ms-excel.sheet.binary.macroEnabled.12',
]);

/**
 * Whether a file is of a kind a message may carry, by its extension or its type.
 *
 * @param file The file.
 * @returns True when it may be attached.
 */
function isAccepted(file: File): boolean {
    const fileExtension = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';

    return EXTENSIONS.has(fileExtension) || TYPES.has(file.type);
}

/**
 * Which of the files picked may join a message, and the first reason one was left out.
 *
 * @param heldCount How many files the message already holds.
 * @param picked The files chosen, dropped or pasted.
 * @returns The files taken, and why the first refused one was not.
 */
export function checkFiles(heldCount: number, picked: File[]): { accepted: File[]; refused: string | null } {
    const accepted: File[] = [];
    let refused: string | null = null;

    for (const file of picked) {
        if (heldCount + accepted.length >= MAX_FILES) {
            refused ??= t('Attach up to {count} files at a time.', { count: MAX_FILES });
            break;
        }
        if (!isAccepted(file)) {
            refused ??= t('{name} cannot be attached: pictures, videos, PDF, text, CSV, Excel, JSON or ZIP only.', { name: file.name });
            continue;
        }
        if (file.size > MAX_BYTES) {
            refused ??= t('{name} is over 50 MB.', { name: file.name });
            continue;
        }
        accepted.push(file);
    }

    return { accepted, refused };
}
