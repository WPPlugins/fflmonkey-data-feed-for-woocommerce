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

import { useEffect, useState } from 'react';

import { useGetHomeQuery } from '../pages/home/api';
import { useHostConnection } from './host-bridge';
import { importFigure } from './import-figure';
import { useStoreReadiness } from './use-store-readiness';

/**
 * How far the store's products got, for every screen that says so: read from the store itself and read again while the import runs.
 *
 * @returns The figure (null until Home has loaded), the store's answer, whether a first answer is awaited, and when the import started.
 */
export function useImportFigure() {
    const { currentData: home } = useGetHomeQuery();
    const { facts } = useHostConnection();
    const [isImporting, setIsImporting] = useState(false);
    const { readiness, isWaiting } = useStoreReadiness(isImporting);
    const figure = home?.store && home.feed ? importFigure(home, readiness, facts) : null;
    const isStillImporting = figure !== null && !figure.isFinished && !figure.isRemoved;

    useEffect(() => setIsImporting(isStillImporting), [isStillImporting]);

    return { figure, readiness, isWaiting, startedAt: facts?.sync.started_at ?? null, syncStatus: facts?.sync.status ?? null };
}
