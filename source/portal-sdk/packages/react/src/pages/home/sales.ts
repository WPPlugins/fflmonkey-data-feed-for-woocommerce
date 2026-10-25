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

import { HostUnavailableError } from '../../../../core/src/index';
import { useHost } from '../../host/context';
import { dateLocale } from '../../i18n/index';

export type SalesState = { code: string; name: string; orders: number; sales: number };
/** `cost` is set against `cost_sales` only: lines with no cost on file are left out of the margin. */
export type SalesDepartment = { name: string; orders: number; sales: number; cost: number | null; cost_sales: number };
export type SalesTop = { name: string; units: number; sales: number };

/** A month of the store's own sales, as the host adds them up: totals only, never an order. */
export type SalesReport = {
    /** 'YYYY-MM' */
    month: string;
    days_in_month: number;
    /** Last day counted: today for the current month, else the last day. */
    through: number;
    currency: string;
    total: number;
    orders: number;
    units: number;
    /** Sum of known costs, or null when no sold product carried one. */
    cost: number | null;
    /** The sales those costs belong to; margin is (cost_sales - cost) / cost_sales. */
    cost_sales: number;
    /** One figure per day, 1..through. */
    daily: number[];
    states: SalesState[];
    departments: SalesDepartment[];
    top: SalesTop[];
    previous: {
        month: string;
        total: number;
        /** The previous month over the same days, for a month still running. */
        same_days_total: number;
        departments: { name: string; sales: number }[];
    } | null;
    /** The earliest month with a sale of ours, so the picker knows where to stop. */
    first_month: string | null;
};

export type SalesStatus = 'waiting' | 'ready' | 'unavailable' | 'error';

/** What the host has answered for a month: its state, the report when there is one, and an error line. */
export type HostSales = { status: SalesStatus; report: SalesReport | null; error: string };

/**
 * A month of the store's own sales, asked of the host (`PortalHost.sales`) and cached by month for the session.
 *
 * @param month The calendar month, 'YYYY-MM'.
 * @returns The status, the report once it arrived, and the host's error message when it failed.
 */
export function useHostSales(month: string): HostSales {
    const { sales } = useHost();
    const [status, setStatus] = useState<SalesStatus>('waiting');
    const [report, setReport] = useState<SalesReport | null>(null);
    const [error, setError] = useState('');
    const cachedReports = useRef(new Map<string, SalesReport>());

    useEffect(() => {
        const cachedReport = cachedReports.current.get(month);

        if (cachedReport) {
            setReport(cachedReport);
            setStatus('ready');

            return;
        }

        if (!sales) {
            setStatus('unavailable');

            return;
        }

        let isLive = true;

        setStatus(current => (current === 'ready' ? 'ready' : 'waiting'));

        sales.month(month).then(
            monthReport => {
                if (!isLive) return;
                cachedReports.current.set(month, monthReport);
                setReport(monthReport);
                setStatus('ready');
            },
            (failure: unknown) => {
                if (!isLive) return;
                if (failure instanceof HostUnavailableError) {
                    setStatus('unavailable');

                    return;
                }
                setError(failure instanceof Error ? failure.message : '');
                setStatus('error');
            },
        );

        return () => {
            isLive = false;
        };
    }, [month, sales]);

    return { status, report, error };
}

/**
 * The month key of a date.
 *
 * @param date Any date in the month.
 * @returns 'YYYY-MM'.
 */
export function monthKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * A month key moved by a number of months.
 *
 * @param key The month to start from, 'YYYY-MM'.
 * @param by How many months forward (positive) or back (negative).
 * @returns The resulting 'YYYY-MM'.
 */
export function shiftMonth(key: string, by: number): string {
    const [year, month] = key.split('-').map(Number);

    return monthKey(new Date(year, month - 1 + by, 1));
}

/**
 * A month as a merchant reads it.
 *
 * @param key The month, 'YYYY-MM'.
 * @param style 'long' for "October 2026", 'name' for "October".
 * @returns The label.
 */
export function monthLabel(key: string, style: 'long' | 'name' = 'long'): string {
    const [year, month] = key.split('-').map(Number);
    const date = new Date(year, month - 1, 1);

    return style === 'name'
        ? date.toLocaleDateString(dateLocale('en-US'), { month: 'long' })
        : date.toLocaleDateString(dateLocale('en-US'), { month: 'long', year: 'numeric' });
}

/**
 * An amount in the store's own currency, which the report carries.
 *
 * @param amount The amount.
 * @param cents Whether to show two decimals.
 * @param currency The ISO currency code.
 * @returns The formatted amount, "$1,234" or "$1,234.56".
 */
export function money(amount: number, cents = false, currency = 'USD'): string {
    return amount.toLocaleString('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: cents ? 2 : 0,
        maximumFractionDigits: cents ? 2 : 0,
    });
}
