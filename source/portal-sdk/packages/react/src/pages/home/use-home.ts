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

import { useState } from 'react';

import { useShownSyncWarningKind } from '../../layout/use-sync-warning';
import { useStartFirstImport } from '../../lib/start-first-import';
import { useOwnWebsite } from '../license/use-own-website';
import { useGetHomeQuery } from './api';
import { homeFigures } from './home-model';
import { monthKey, useHostSales } from './sales';

/**
 * The Home screen's state: the payload, the month on screen, the host's sales for it, and the figures the board shows.
 *
 * @returns The query state, the month and its setter, the sales answer, the figures (null until the payload arrives), and
 *          whether the store is its own website, whose sales no plugin adds up.
 */
export function useHome() {
    const { data, isLoading, isError } = useGetHomeQuery();
    const isOwnWebsite = useOwnWebsite();
    const shownWarning = useShownSyncWarningKind();
    useStartFirstImport(data?.feed.visible ?? 0);

    const currentMonth = monthKey(new Date());
    const [month, setMonth] = useState(currentMonth);
    const sales = useHostSales(month);

    return {
        isLoading,
        isError,
        data: data ?? null,
        month,
        currentMonth,
        setMonth,
        sales,
        figures: data ? homeFigures(data, month, currentMonth, sales, shownWarning) : null,
        isOwnWebsite,
    };
}
