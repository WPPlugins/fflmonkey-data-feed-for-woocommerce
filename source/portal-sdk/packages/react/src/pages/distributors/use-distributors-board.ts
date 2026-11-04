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

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
    useDeleteDistributorAccountMutation,
    useGetDistributorAccountsQuery,
    useGetDistributorsQuery,
    useUpsertDistributorAccountMutation,
    type DistributorAccountRow,
    type DistributorRow,
} from './api';
import { useConfirm } from '../../shared/confirm-dialog';
import {
    CONNECTED_HOLD_MS,
    connectedMessage,
    disconnectedMessage,
    disconnectQuestion,
    failureMessage,
    visibleDistributors,
    type ConnectPhase,
} from './distributors-model';
import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

/** The credentials a merchant submits for one distributor. */
export type CredentialsInput = { slug: string; credentials: Record<string, string> };

/** One table row. */
export type BoardRow = {
    distributor: DistributorRow;
    isSelected: boolean;
    account: DistributorAccountRow | null;
    isBusy: boolean;
};

/** What the credentials dialog shows. */
export type BoardDialog = {
    editing: DistributorRow | null;
    isUpdating: boolean;
    phase: ConnectPhase;
    isVerified: boolean;
    error: string | null;
    onClose: () => void;
    onSubmit: (input: CredentialsInput) => void;
};

/** Everything the board renders. */
export type DistributorsBoard = {
    status: 'loading' | 'error' | 'ready';
    loadError: string;
    hasNoneSelected: boolean;
    search: string;
    onSearchChange: (search: string) => void;
    rows: BoardRow[];
    dialog: BoardDialog;
    onConnect: (slug: string) => void;
    onDisconnect: (slug: string) => void;
};

/** The distributor whose check just succeeded, held on screen before the dialog closes. */
type ConnectedResult = { slug: string; verified: boolean };

/**
 * The Distributors board: the lists, the search, the credentials dialog and the two row actions. A connect clears the search it was submitted under.
 *
 * @returns The board's state and handlers.
 */
export function useDistributorsBoard(): DistributorsBoard {
    const meta = useGetDistributorsQuery();
    const accounts = useGetDistributorAccountsQuery();
    const confirm = useConfirm();

    const [upsert, upsertState] = useUpsertDistributorAccountMutation();
    const [disconnect] = useDeleteDistributorAccountMutation();

    const [search, setSearch] = useState('');
    const [editingSlug, setEditingSlug] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [disconnectingSlug, setDisconnectingSlug] = useState<string | null>(null);
    const [connected, setConnected] = useState<ConnectedResult | null>(null);
    const closeTimer = useRef<number | null>(null);
    const openSlug = useRef<string | null>(null);

    useEffect(() => () => {
        if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    }, []);

    const all = meta.currentData?.distributors ?? [];
    const selected = meta.currentData?.selected_order ?? [];
    const bySlug = new Map<string, DistributorRow>(all.map(distributor => [distributor.slug, distributor]));
    const accountBySlug = new Map(
        (accounts.currentData?.accounts ?? []).map(account => [account.distributor_slug ?? '', account]),
    );
    const nameOf = (slug: string) => bySlug.get(slug)?.name ?? slug;

    const openDialog = (slug: string | null) => {
        if (closeTimer.current !== null) {
            window.clearTimeout(closeTimer.current);
            closeTimer.current = null;
        }
        setConnected(null);
        setFormError(null);
        openSlug.current = slug;
        setEditingSlug(slug);
    };

    const submitCredentials = async (input: CredentialsInput) => {
        setFormError(null);
        const name = nameOf(input.slug);
        const searchAtSubmit = search;

        try {
            const result = await upsert(input).unwrap();
            toast.success(connectedMessage(name, result.verified));
            setSearch(current => (current === searchAtSubmit ? '' : current));
            if (openSlug.current === input.slug) {
                setConnected({ slug: input.slug, verified: result.verified });
                closeTimer.current = window.setTimeout(() => openDialog(null), CONNECTED_HOLD_MS);
            }
        } catch (failure) {
            if (openSlug.current !== input.slug) return;
            setFormError(failureMessage(failure, t('Could not connect.')));
        }
    };

    const disconnectRow = async (slug: string) => {
        const name = nameOf(slug);
        const isConfirmed = await confirm(disconnectQuestion(name));
        if (!isConfirmed) return;

        setDisconnectingSlug(slug);
        try {
            await disconnect({ slug }).unwrap();
            const remaining = selected.filter(selectedSlug => selectedSlug !== slug);
            toast.success(disconnectedMessage(name, remaining.length));
        } catch (failure) {
            toast.error(failureMessage(failure, 'Could not disconnect.'));
        } finally {
            setDisconnectingSlug(null);
        }
    };

    const editing = editingSlug ? bySlug.get(editingSlug) ?? null : null;
    const isChecking = editing !== null && upsertState.isLoading && upsertState.originalArgs?.slug === editing.slug;
    const phase: ConnectPhase = editing && connected?.slug === editing.slug ? 'connected' : isChecking ? 'checking' : 'form';

    return {
        status: statusOf(meta.isFetching, meta.isError, meta.currentData !== undefined),
        loadError: explainFailure(meta.error, t('Failed to load distributors.')),
        hasNoneSelected: selected.length === 0,
        search,
        onSearchChange: setSearch,
        rows: visibleDistributors(all, search).map(distributor => ({
            distributor,
            isSelected: selected.includes(distributor.slug),
            account: accountBySlug.get(distributor.slug) ?? null,
            isBusy: disconnectingSlug === distributor.slug,
        })),
        dialog: {
            editing,
            isUpdating: editing ? Boolean(accountBySlug.get(editing.slug)) : false,
            phase,
            isVerified: connected?.verified ?? false,
            error: formError,
            onClose: () => openDialog(null),
            onSubmit: input => void submitCredentials(input),
        },
        onConnect: slug => openDialog(slug),
        onDisconnect: slug => void disconnectRow(slug),
    };
}

/**
 * Whether the board can draw yet.
 *
 * @param isFetching Whether the distributors are being fetched.
 * @param isError    Whether the fetch failed.
 * @param hasData    Whether a response is in hand.
 * @returns loading, error or ready.
 */
function statusOf(isFetching: boolean, isError: boolean, hasData: boolean): DistributorsBoard['status'] {
    if (isFetching && !hasData) return 'loading';
    if (isError || !hasData) return 'error';

    return 'ready';
}
