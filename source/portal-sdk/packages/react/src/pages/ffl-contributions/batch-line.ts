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


import { t, tn } from '../../i18n/index';

import { isUnsettled, type BatchEntry } from './dealer-documents-model';

/** How a drop stands, counted. */
export type BatchCounts = { total: number; sent: number; read: number; onFile: number; checking: number; unreadable: number; refused: number; skipped: number; failed: number };

/**
 * Counts a drop's files by where they stand.
 *
 * @param entries The drop's files.
 * @returns The counts.
 */
export function countBatch(entries: BatchEntry[]): BatchCounts {
    const counts: BatchCounts = { total: entries.length, sent: 0, read: 0, onFile: 0, checking: 0, unreadable: 0, refused: 0, skipped: 0, failed: 0 };
    for (const entry of entries) {
        if (entry.phase === 'skipped') counts.skipped += 1;
        if (entry.phase === 'failed') counts.failed += 1;
        if (entry.phase !== 'sent' || entry.contribution === null) continue;
        counts.sent += 1;
        const state = entry.contribution.state;
        if (state === undefined || isUnsettled(entry.contribution)) continue;
        counts.read += 1;
        if (state === 'on_file') counts.onFile += 1;
        if (state === 'checking') counts.checking += 1;
        if (state === 'unreadable') counts.unreadable += 1;
        if (state === 'refused') counts.refused += 1;
    }

    return counts;
}

/**
 * The line under the drop area: how the drop is going, then how it went.
 *
 * @param counts The drop, counted.
 * @returns The sentence, and the share of the work done, 0 to 1, while it runs.
 */
export function batchLine(counts: BatchCounts): { sentence: string; progress: number | null } {
    const settledToSend = counts.sent + counts.skipped + counts.failed;
    if (settledToSend < counts.total) {
        return {
            sentence: tn('Sending {count} file: {sent} sent.', 'Sending {count} files: {sent} sent.', counts.total, { sent: String(settledToSend) }),
            progress: settledToSend / counts.total,
        };
    }
    if (counts.read < counts.sent) {
        return {
            sentence: tn('Reading {count} file: {read} read.', 'Reading {count} files: {read} read.', counts.sent, { read: String(counts.read) }),
            progress: counts.read / counts.sent,
        };
    }

    return { sentence: finishedSentence(counts), progress: null };
}

/**
 * How a finished drop went, in one sentence.
 *
 * @param counts The drop, counted.
 * @returns The sentence.
 */
function finishedSentence(counts: BatchCounts): string {
    const parts = [
        counts.onFile ? t('{count} on file', { count: String(counts.onFile) }) : '',
        counts.checking ? t('{count} being checked by FFL Monkey', { count: String(counts.checking) }) : '',
        counts.unreadable ? t('{count} could not be read', { count: String(counts.unreadable) }) : '',
        counts.refused ? t('{count} refused', { count: String(counts.refused) }) : '',
    ].filter(Boolean);
    const read = counts.sent === 0 ? '' : tn('{count} file read', '{count} files read', counts.sent) + (parts.length ? `: ${parts.join(', ')}.` : '.');
    const skipped = counts.skipped ? tn('{count} was sent before, so it was skipped.', '{count} were sent before, so they were skipped.', counts.skipped) : '';
    const failed = counts.failed ? tn('{count} was not sent.', '{count} were not sent.', counts.failed) : '';

    return [read, skipped, failed].filter(Boolean).join(' ');
}
