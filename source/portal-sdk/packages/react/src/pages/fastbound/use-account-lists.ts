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

import { skipToken } from '@reduxjs/toolkit/query/react';

import { useGetFastBoundAccountListsQuery, type FastBoundCheck, type FastBoundConnection } from './fastbound';
import { failureMessage } from './fastbound-errors';
import { t } from '../../i18n/index';

/** The connected account's users, acquire types and locations: not asked for, on their way, refused, or here. */
export type AccountListsState =
    | { status: 'off' }
    | { status: 'loading' }
    | { status: 'failed'; message: string }
    | { status: 'ready'; found: FastBoundCheck };

/**
 * The connected account's lists, read with the stored key once the connection shows, and again for a new account or key;
 * not while the website does not hold FastBound or FastBound refuses the stored credentials.
 *
 * @param connection The connection, or null while not connected.
 * @param isEntitled Whether the website holds FastBound now.
 * @returns The lists' state.
 */
export function useAccountLists(connection: FastBoundConnection | null, isEntitled: boolean): AccountListsState {
    const isAsked = connection !== null && isEntitled && connection.status !== 'auth_failed';
    const { currentData, isError, error } = useGetFastBoundAccountListsQuery(
        isAsked ? { account_number: connection.account_number, key_last_four: connection.api_key_last_four } : skipToken,
    );

    if (!isAsked) return { status: 'off' };
    if (currentData) return { status: 'ready', found: currentData };
    if (isError) return { status: 'failed', message: failureMessage(error, t('FastBound could not be checked. Try again.')) };

    return { status: 'loading' };
}
