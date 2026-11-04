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

import { useAppDispatch } from '../../redux/hooks';
import { rememberFirstRunHere, useGetLicenseQuery, useRememberFirstRunMutation, type FirstRun } from './api';

/**
 * What the screens have already shown this store once, and how they remember more of it. An operator acting as the store
 * sees what the merchant would, and leaves the merchant's own first run untouched.
 *
 * @returns Whether the store is known not to have seen the tour, whether it hid the list on Home, and the way to remember each.
 */
export function useFirstRun() {
    const { currentData } = useGetLicenseQuery();
    const [rememberOnServer] = useRememberFirstRunMutation();
    const dispatch = useAppDispatch();
    const firstRun = currentData?.license.first_run;
    const isActing = Boolean(currentData?.viewer?.acting_as);

    const remember = useCallback((fact: keyof FirstRun) => {
        dispatch(rememberFirstRunHere(fact));

        if (!isActing) void rememberOnServer({ [fact]: true });
    }, [dispatch, isActing, rememberOnServer]);

    return {
        /** False, not absent, from a backend that remembers: an older backend starts no tour by itself. */
        isTourDue: firstRun?.tour_seen === false && !isActing,
        isReadyListHidden: firstRun?.ready_list_hidden === true,
        rememberTourSeen: useCallback(() => remember('tour_seen'), [remember]),
        hideReadyList: useCallback(() => remember('ready_list_hidden'), [remember]),
    };
}
