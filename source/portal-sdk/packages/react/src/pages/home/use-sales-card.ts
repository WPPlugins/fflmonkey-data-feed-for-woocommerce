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

import { monthLabel, type SalesReport, type SalesStatus } from './sales';
import { salesCardContent } from './sales-card-model';

/** Which of the two views of the month is open. */
export type SalesView = 'time' | 'map';

type SalesCardInput = {
    month: string;
    status: SalesStatus;
    report: SalesReport | null;
    error: string;
    nextStep: { label: string; to: string } | null;
};

/**
 * The sales card's state: which view is open, and what the card shows for the month.
 *
 * @param input The month, the host's answer, and the first unfinished setup step when there is one.
 * @returns The open view and its switches, the month's name, and the card's content.
 */
export function useSalesCard({ month, status, report, error, nextStep }: SalesCardInput) {
    const [view, setView] = useState<SalesView>('time');
    const monthName = monthLabel(month, 'name');
    const shown = report && report.month === month ? report : null;

    return {
        view,
        showOverTime: () => setView('time'),
        showByState: () => setView('map'),
        monthName,
        content: salesCardContent(status, shown, error, monthName, nextStep !== null),
    };
}
