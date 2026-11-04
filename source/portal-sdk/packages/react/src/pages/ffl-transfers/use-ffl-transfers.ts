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

import { useCallback, useRef, useState } from 'react';

import { useHost } from '../../host/context';
import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';
import { useStoreReadiness } from '../../lib/use-store-readiness';

import { useGetFflTransfersQuery, type OpenTransfer, type TransferParty } from './api';
import { firstOrderRows } from './ready-rows';
import {
    PARTIES,
    isLate,
    matchesSearch,
    nextStep,
    orderPlace,
    partyHint,
    partyTitle,
    shippedLine,
    statusLabel,
    statusTone,
    waitedDays,
    waitedText,
    whyLine,
    type NextStep,
    type TransferTone,
} from './transfers-model';

/** One open transfer, in the words and links the row shows. */
export type TransferRow = {
    id: number;
    orderLabel: string;
    buyerName: string;
    dealerName: string;
    why: string;
    status: string;
    tone: TransferTone;
    waited: string;
    isLate: boolean;
    next: NextStep;
    /** The order's page in the store's admin, at its FFL transfer box, or null when there is none to open. */
    href: string | null;
};

/** The transfers waiting on one party. */
export type TransferGroup = { party: TransferParty; title: string; rows: TransferRow[] };

/** A count at the top of the card. */
export type TransferTile = { party: TransferParty; title: string; hint: string | null; count: number };

/**
 * The Transfers tab's state: the store's open transfers by who they wait on, the search, the links into the orders, and what stands between a store with no orders and its first one.
 *
 * @returns What the view renders from, and its actions.
 */
export function useFflTransfers() {
    const host = useHost();
    const { currentData, isFetching, isError, error } = useGetFflTransfersQuery();
    const { readiness, isWaiting } = useStoreReadiness();
    const [query, setQuery] = useState('');
    const groupNodes = useRef(new Map<TransferParty, HTMLElement>());
    const now = Date.now();

    const toRow = (transfer: OpenTransfer): TransferRow => {
        const days = waitedDays(transfer.waiting_since, now);

        return {
            id: transfer.id,
            orderLabel: transfer.order_number ? `#${transfer.order_number}` : '#',
            buyerName: transfer.buyer_name ?? '',
            dealerName: transfer.dealer_name ?? (transfer.option === 'store' ? t('Your store') : t('No dealer yet')),
            why: whyLine(transfer),
            status: statusLabel(transfer.status),
            tone: statusTone(transfer.status),
            waited: waitedText(days),
            isLate: isLate(days),
            next: nextStep(transfer.status),
            href: transfer.order_id === null ? null : (host.orders?.edit(transfer.order_id, orderPlace(transfer.status)) ?? null),
        };
    };

    const visible = (currentData?.transfers ?? []).filter(transfer => matchesSearch(transfer, query.trim()));
    const groups: TransferGroup[] = PARTIES.map(party => ({
        party,
        title: partyTitle(party),
        rows: visible.filter(transfer => transfer.waits_on === party).map(toRow),
    })).filter(group => group.rows.length > 0);
    const tiles: TransferTile[] = PARTIES.map(party => ({ party, title: partyTitle(party), hint: partyHint(party), count: currentData?.counts?.[party] ?? 0 }));
    const shipped = currentData?.shipped_this_month ?? { shipped: 0, received: 0 };
    const hasOpen = (currentData?.transfers?.length ?? 0) > 0;

    const registerGroup = useCallback((party: TransferParty, node: HTMLElement | null) => {
        if (node) groupNodes.current.set(party, node);
        else groupNodes.current.delete(party);
    }, []);

    return {
        isLoading: (isFetching && !currentData) || isWaiting,
        hasFailed: isError || (!isFetching && !currentData),
        failureMessage: explainFailure(error, t('Failed to load transfers.')),
        query,
        setQuery,
        tiles,
        groups,
        hasOpen,
        /** The store has never had a firearm order, which it knows and FFL Monkey may not yet. */
        isBeforeFirstOrder: readiness?.has_firearm_orders === false && !hasOpen,
        firstOrderRows: readiness ? firstOrderRows(readiness, host.platform) : [],
        shopUrl: readiness?.shop_url ?? null,
        shippedLine: shippedLine(shipped.shipped, shipped.received),
        shippedHref: host.orders?.shipped() ?? null,
        registerGroup,
        jumpTo: (party: TransferParty) => groupNodes.current.get(party)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        open: (href: string | null) => {
            if (href) window.location.assign(href);
        },
    };
}

export type FflTransfersState = ReturnType<typeof useFflTransfers>;
