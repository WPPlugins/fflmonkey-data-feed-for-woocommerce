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

import { useCallback } from 'react';

import { useHost } from '../../../host/context';
import { api } from '../../../redux/api';
import { useAppDispatch } from '../../../redux/hooks';
import { useGetSupportTicketsQuery } from '../api';
import { inboxHeading } from '../lib/format';
import { useDrafts } from './use-drafts';
import { useLiveUpdates } from './use-live-updates';
import { useSupportRoute } from './use-support-route';

/**
 * The Support screen's state: where it is, the store's tickets kept current, and the unsent drafts.
 *
 * @returns The route, the drafts, the tickets payload and what is drawn from it (the list's heading among it), and a way to refresh the list.
 */
export function useSupportScreen() {
    const route = useSupportRoute();
    const dispatch = useAppDispatch();
    const { support } = useHost();
    const drafts = useDrafts();
    const { currentData, isError } = useGetSupportTicketsQuery(undefined, useLiveUpdates());

    const refreshList = useCallback(() => {
        dispatch(api.util.invalidateTags([{ type: 'Support', id: 'LIST' }]));
    }, [dispatch]);

    const currentTicket = currentData?.tickets.find(ticket => ticket.code.toLowerCase() === route.currentCode);

    return {
        ...route,
        drafts,
        payload: currentData,
        isError: isError && currentData === undefined,
        products: currentData?.products ?? [],
        inboxHeading: inboxHeading(currentData?.products ?? []),
        isCurrentUnread: currentTicket?.unread === true,
        contactName: support?.contact?.name,
        refreshList,
    };
}
