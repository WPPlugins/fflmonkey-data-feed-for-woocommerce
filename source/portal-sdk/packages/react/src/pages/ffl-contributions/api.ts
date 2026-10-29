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


import http from '../../lib/axios';
import { api } from '../../redux/api';

/** Where an upload stands, as the server files it. */
export type DocumentState = 'waiting' | 'reading' | 'on_file' | 'checking' | 'unreadable' | 'refused';

/** Why an upload waits for FFL Monkey's team. */
export type ReviewReason = { code: string; fields?: string[]; on_document?: string | null; on_record?: string | null };

/** Who an upload is about: ATF's record once on file, else what was read off the file. */
export type DocumentDealer = {
    from: 'record' | 'document';
    name: string | null;
    license_number: string | null;
    city: string | null;
    state: string | null;
    expires_on: string | null;
};

/** One dealer document the store uploaded, and what became of it. */
export type FflContribution = {
    id: number;
    supplied_license_number: string;
    status: string | null;
    created_at: string | null;
    decided_at: string | null;
    ffl_dealer_id: number | null;
    ocr_confidence: number | null;
    ocr_provider: string | null;
    decision_reason: string | null;
    kind?: 'ffl' | 'sot';
    kind_label?: string;
    file_name?: string | null;
    is_collected?: boolean;
    state?: DocumentState;
    review?: ReviewReason | null;
    dealer?: DocumentDealer | null;
};

/** One page of the store's uploads, with the counts over all of them. */
export type ContributionsPayload = {
    contributions: FflContribution[];
    meta: { total: number; per_page: number; current_page: number; last_page: number };
    stats: {
        total: number;
        by_status: Record<string, number>;
        by_state?: Partial<Record<DocumentState, number>>;
    };
};

/** What the list asks for: one page of the store's collected documents, narrowed to some states (none for all). */
export type ContributionsQuery = { page: number; perPage: number; states: readonly DocumentState[]; search: string };

/** The answer to one file sent: the upload, and whether the same file was sent before. */
export type CollectedAnswer = { contribution: FflContribution; duplicate: boolean };

const contributionsApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        /** The store's collected documents, newest first, one page at a time. */
        getFflContributions: build.query<ContributionsPayload, ContributionsQuery>({
            query: ({ page, perPage, states, search }) => ({
                url: '/ffl-checkout/contributions',
                params: {
                    collected: 1,
                    page,
                    per_page: perPage,
                    ...(states.length ? { state: states.join(',') } : {}),
                    ...(search ? { q: search } : {}),
                },
            }),
            providesTags: result =>
                result
                    ? [
                          ...result.contributions.map(({ id }) => ({
                              type: 'FflContribution' as const,
                              id,
                          })),
                          { type: 'FflContribution' as const, id: 'LIST' },
                      ]
                    : [{ type: 'FflContribution' as const, id: 'LIST' }],
        }),
    }),
});

export const { useGetFflContributionsQuery } = contributionsApi;

/**
 * Sends one dealer document the store collected.
 *
 * @param file The file.
 * @param signal Aborts the upload.
 * @returns The upload, and whether the store had sent the same file before.
 */
export async function sendDealerDocument(file: File, signal: AbortSignal): Promise<CollectedAnswer> {
    const data = new FormData();
    data.append('file', file);
    const response = await http<CollectedAnswer>({ url: '/ffl-checkout/contributions', method: 'POST', data, signal });

    return response.data;
}

/**
 * The store's uploads with these ids, as they stand now.
 *
 * @param ids At most 100 ids.
 * @returns The uploads found.
 */
export async function fetchDealerDocuments(ids: number[]): Promise<FflContribution[]> {
    const response = await http<ContributionsPayload>({
        url: '/ffl-checkout/contributions',
        method: 'GET',
        params: { collected: 1, ids: ids.join(',') },
    });

    return response.data.contributions;
}
