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

import type { SalesReport, SalesStatus } from './sales';
import { SalesCardView } from './sales-card-view';
import { useSalesCard } from './use-sales-card';

type SalesCardProps = {
    month: string;
    status: SalesStatus;
    report: SalesReport | null;
    error: string;
    /** The first unfinished setup step, when there is one. */
    nextStep: { label: string; to: string } | null;
};

/** The month's sales card: its state joined to its markup. */
export function SalesCard({ month, status, report, error, nextStep }: SalesCardProps) {
    const card = useSalesCard({ month, status, report, error, nextStep });

    return (
        <SalesCardView
            month={month}
            monthName={card.monthName}
            status={status}
            view={card.view}
            content={card.content}
            onShowOverTime={card.showOverTime}
            onShowByState={card.showByState}
        />
    );
}
