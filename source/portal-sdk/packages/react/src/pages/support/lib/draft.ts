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

/** One file in a message not sent yet, uploading from the moment it was attached. */
export type DraftFile = {
    key: string;
    file: File;
    state: 'uploading' | 'ready' | 'failed';
    progress: number;
    id: string | null;
    error: string | null;
};

/** A message not sent yet: its words and its files. */
export type Draft = { text: string; files: DraftFile[] };

/** The draft of a ticket nothing has been typed into. */
export const NO_DRAFT: Draft = { text: '', files: [] };

/** The draft key of the new-ticket form; every other draft is keyed by ticket code. */
export const NEW_TICKET = 'new';

/** The unsent messages, one per ticket, and what can be done to them. */
export type Drafts = {
    get: (draftKey: string) => Draft;
    setText: (draftKey: string, text: string) => void;
    attach: (draftKey: string, picked: File[]) => string | null;
    remove: (draftKey: string, fileKey: string) => void;
    retry: (draftKey: string, fileKey: string) => void;
    sent: (draftKey: string) => void;
    reupload: (draftKey: string) => void;
};

/**
 * Whether every file in the draft has finished uploading.
 *
 * @param draft The draft.
 * @returns True when the message can name all its files.
 */
export function uploadsReady(draft: Draft): boolean {
    return draft.files.every(file => file.state === 'ready');
}
