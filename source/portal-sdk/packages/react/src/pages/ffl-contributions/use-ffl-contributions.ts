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


import { useEffect, useMemo, useState } from 'react';

import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

import { useGetFflContributionsQuery, type DocumentState } from './api';
import { entryRow, FILTERS, filterLabel, isUnsettled, uploadRow, type DocumentRow } from './dealer-documents-model';
import { useCollectionUpload } from './use-collection-upload';
import { useDropArea } from './use-drop-area';

/** How many uploads one page shows. */
const PER_PAGE = 50;

/** How often a page with uploads being read is asked for again. */
const REFRESH_EVERY_MS = 4000;

/** How long typing rests before the search is asked for. */
const SEARCH_AFTER_MS = 300;

/**
 * The Dealer licences tab's state: the store's collected documents, page by page, narrowed by a filter and a search,
 * with the files of this visit's drops at the top while they are sent and read.
 *
 * @returns Everything the screen draws, and what each control does.
 */
export function useFflContributions() {
    const [filter, setFilter] = useState<'all' | DocumentState>('all');
    const [typed, setTyped] = useState('');
    const search = useSettled(typed.trim(), SEARCH_AFTER_MS);
    const [page, setPage] = useState(1);
    const isVisible = usePageVisible();
    const today = useMemo(() => new Date(), []);
    const state = FILTERS.find(entry => entry.key === filter)?.state ?? null;

    const [isRefreshing, setIsRefreshing] = useState(false);
    const query = useGetFflContributionsQuery(
        { page, perPage: PER_PAGE, state, search },
        { pollingInterval: isRefreshing && isVisible ? REFRESH_EVERY_MS : 0 },
    );
    const upload = useCollectionUpload(() => void query.refetch());
    const drop = useDropArea(upload.addFiles);
    // `currentData` is this filter's page, absent while it loads; `data` is the last page of any filter, which keeps the
    // card, its filters and counts on screen while another filter's page is fetched.
    const data = query.currentData;
    const last = query.data;
    const isLoadingRows = !data && query.isFetching;

    useEffect(() => {
        setIsRefreshing(!query.isError && (data?.contributions ?? []).some(isUnsettled));
    }, [data, query.isError]);

    const rows = useMemo((): DocumentRow[] => {
        const isPlain = filter === 'all' && search === '' && page === 1;
        const shownHere = isPlain ? upload.entries : [];
        const inDrop = new Set(shownHere.flatMap(entry => (entry.phase === 'sent' && entry.contribution ? [entry.contribution.id] : [])));
        const dropRows = shownHere.map(entry => (entry.phase === 'sent' && entry.contribution ? uploadRow(entry.contribution, today) : entryRow(entry)));
        const listRows = (data?.contributions ?? []).filter(contribution => !inDrop.has(contribution.id)).map(contribution => uploadRow(contribution, today));

        return [...dropRows, ...listRows];
    }, [data, filter, page, search, today, upload.entries]);

    const byState = last?.stats.by_state ?? {};

    return {
        isLoading: !last && query.isFetching,
        hasFailed: !last && query.isError,
        isLoadingRows,
        failureMessage: explainFailure(query.error, t('Failed to load contributions.')),
        filters: FILTERS.map(entry => ({
            key: entry.key,
            label: filterLabel(entry.key),
            count: entry.state === null ? last?.stats.total ?? 0 : byState[entry.state] ?? 0,
            isPressed: entry.key === filter,
        })),
        chooseFilter: (key: 'all' | DocumentState) => {
            setFilter(key);
            setPage(1);
        },
        typed,
        setTyped: (value: string) => {
            setTyped(value);
            setPage(1);
        },
        rows,
        isEmpty: rows.length === 0 && !isLoadingRows,
        hasNarrowed: filter !== 'all' || search !== '',
        page: data?.meta.current_page ?? page,
        lastPage: data?.meta.last_page ?? 1,
        setPage,
        batchLine: upload.line,
        isOver: drop.isOver,
        dropHandlers: drop.handlers,
        onChoose: drop.onChoose,
    };
}

/** The Dealer licences tab's state, as the screen reads it. */
export type FflContributionsState = ReturnType<typeof useFflContributions>;

/**
 * A value that follows another once it has stopped changing for a while.
 *
 * @param value The value.
 * @param delay How long it must rest, in milliseconds.
 * @returns The value, once settled.
 */
function useSettled(value: string, delay: number): string {
    const [settled, setSettled] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setSettled(value), delay);

        return () => clearTimeout(timer);
    }, [value, delay]);

    return settled;
}

/**
 * Whether the page is in view, kept up to date.
 *
 * @returns True unless the page is hidden.
 */
function usePageVisible(): boolean {
    const [isVisible, setIsVisible] = useState(() => document.visibilityState !== 'hidden');

    useEffect(() => {
        const onChange = () => setIsVisible(document.visibilityState !== 'hidden');
        document.addEventListener('visibilitychange', onChange);

        return () => document.removeEventListener('visibilitychange', onChange);
    }, []);

    return isVisible;
}
