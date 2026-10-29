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


import { dateLocale, t } from '../../i18n/index';

import type { DocumentState, FflContribution } from './api';
import { stateWords } from './reason-words';

/** A file of a drop, before and after it is sent. */
export type BatchEntry = {
    key: string;
    file: File;
    phase: 'waiting' | 'uploading' | 'sent' | 'skipped' | 'failed';
    /** The upload, once sent (or the earlier one, when skipped). */
    contribution: FflContribution | null;
    /** Why it was not sent, in the merchant's words. */
    failure: string | null;
};

/** One row of the table: an upload, or a file of this drop not sent yet. */
export type DocumentRow = {
    key: string;
    dealerName: string;
    isDealerKnown: boolean;
    licenseNumber: string;
    kind: string;
    location: string;
    expires: string;
    status: string;
    why: string;
    fileName: string;
    uploaded: string;
};

/** The states a row moves on from by itself, while it is read. */
const UNSETTLED: ReadonlySet<DocumentState> = new Set(['waiting', 'reading']);

/** The filters over the list, with the states each one asks for and counts; none for All. A file waiting to be read or being read is being checked. */
export const FILTERS: ReadonlyArray<{ key: 'all' | DocumentState; states: readonly DocumentState[] }> = [
    { key: 'all', states: [] },
    { key: 'on_file', states: ['on_file'] },
    { key: 'checking', states: [...UNSETTLED, 'checking'] },
    { key: 'unreadable', states: ['unreadable'] },
];

/**
 * How many uploads a filter holds.
 *
 * @param states The states the filter asks for; none for All.
 * @param total Every upload.
 * @param byState The uploads in each state.
 * @returns The count.
 */
export function filterCount(states: readonly DocumentState[], total: number, byState: Partial<Record<DocumentState, number>>): number {
    if (states.length === 0) return total;

    return states.reduce((sum, state) => sum + (byState[state] ?? 0), 0);
}

/**
 * Whether an upload is still being read, so the screen keeps asking.
 *
 * @param contribution The upload.
 * @returns True while it waits to be read or is read.
 */
export function isUnsettled(contribution: FflContribution): boolean {
    return contribution.state !== undefined && UNSETTLED.has(contribution.state);
}

/**
 * A filter's words.
 *
 * @param key The filter.
 * @returns Its label.
 */
export function filterLabel(key: 'all' | DocumentState): string {
    switch (key) {
        case 'on_file':
            return t('On file');
        case 'checking':
            return t('Being checked');
        case 'unreadable':
            return t('Could not read');
        default:
            return t('All');
    }
}

/**
 * A date as the table writes it: "Oct 12, 2026".
 *
 * @param iso The date, or a timestamp.
 * @returns The date in words, or '' when there is none.
 */
export function shortDate(iso: string | null | undefined): string {
    if (!iso) return '';
    const date = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);

    return date.toLocaleDateString(dateLocale('en-US'), { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/**
 * Whether a document's last day has passed.
 *
 * @param iso Its last day, YYYY-MM-DD.
 * @param today Today.
 * @returns True when it has.
 */
export function hasPassed(iso: string | null | undefined, today: Date): boolean {
    return Boolean(iso) && new Date(`${iso}T23:59:59Z`) < today;
}

/**
 * One upload as a row of the table.
 *
 * @param contribution The upload.
 * @param today Today.
 * @returns The row.
 */
export function uploadRow(contribution: FflContribution, today: Date): DocumentRow {
    const dealer = contribution.dealer ?? null;
    const place = [dealer?.city, dealer?.state].filter(Boolean).join(', ');
    const words = stateWords(contribution);
    const hasExpired = hasPassed(dealer?.expires_on, today);

    return {
        key: `upload-${contribution.id}`,
        dealerName: dealer?.name ?? contribution.file_name ?? '',
        isDealerKnown: Boolean(dealer?.name),
        licenseNumber: dealer?.license_number ?? '',
        kind: contribution.kind === 'sot' ? t('SOT stamp') : t('FFL licence'),
        location: place,
        expires: hasExpired ? t('Expired {date}', { date: shortDate(dealer?.expires_on) }) : shortDate(dealer?.expires_on),
        status: words.status,
        why: words.why,
        fileName: contribution.file_name ?? '',
        uploaded: shortDate(contribution.created_at),
    };
}

/**
 * A file of this drop not sent (yet), as a row of the table.
 *
 * @param entry The file.
 * @returns The row.
 */
export function entryRow(entry: BatchEntry): DocumentRow {
    const base = {
        key: entry.key,
        dealerName: entry.file.name,
        isDealerKnown: false,
        licenseNumber: '',
        kind: '',
        location: '',
        expires: '',
        fileName: entry.file.name,
        uploaded: '',
    };
    if (entry.phase === 'uploading') return { ...base, status: t('Uploading'), why: '' };
    if (entry.phase === 'skipped') {
        return { ...base, status: t('Skipped'), why: t('You sent this file before, on {date}.', { date: shortDate(entry.contribution?.created_at) }) };
    }
    if (entry.phase === 'failed') return { ...base, status: t('Not sent'), why: entry.failure ?? '' };

    return { ...base, status: t('Waiting to send'), why: '' };
}
