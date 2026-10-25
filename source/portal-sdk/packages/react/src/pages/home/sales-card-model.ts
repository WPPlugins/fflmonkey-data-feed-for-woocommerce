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

import { monthLabel, type SalesReport, type SalesStatus } from './sales';
import { t } from '../../i18n/index';

/** What the faded example chart says when there are no numbers to show. */
export type GhostMessage = { title: string; body: string };

/** How the month stands against the previous one. */
export type SalesComparison = {
    /** The month is still running, so the comparison is over the same days. */
    isRunning: boolean;
    /** The change as a whole percentage, or null without a previous figure. */
    percent: number | null;
    /** The previous month's name, or '' without one. */
    previousName: string;
};

/** Either the example chart with its message, or the month's report with its comparison. */
export type SalesCardContent =
    | { kind: 'empty'; title: string; body: string }
    | { kind: 'sales'; shown: SalesReport; comparison: SalesComparison };

/**
 * The sentence over the example chart, by why there are no numbers.
 *
 * @param status The host's answer state.
 * @param shown The report for the month on screen, or null.
 * @param error The host's error message.
 * @param monthName The month's name.
 * @param hasNextStep Whether setup is still incomplete.
 * @returns The title and the line under it.
 */
export function ghostMessage(
    status: SalesStatus,
    shown: SalesReport | null,
    error: string,
    monthName: string,
    hasNextStep: boolean,
): GhostMessage {
    if (status === 'unavailable') {
        return {
            title: t('Update the plugin to see your sales'),
            body: t('Your store adds up its own sales, inside WordPress. Update the FFLMonkey Data Feed plugin and they appear here.'),
        };
    }

    if (status === 'error') {
        return {
            title: t('Your store could not add up its sales'),
            body: error || t('Try again in a minute. Nothing else on this page depends on it.'),
        };
    }

    if (status === 'waiting' && !shown) {
        return { title: t('Adding up your sales…'), body: t('Your store is counting its own orders for {month}.', { month: monthName }) };
    }

    if (hasNextStep && !shown?.first_month) {
        return {
            title: t('You haven’t sold any Data Feed products yet'),
            body: t('Daily sales, your best sellers and what you made on each, once your store has products. Finish setup above to get started.'),
        };
    }

    return {
        title: t('No sales of FFLMonkey products in {month} yet', { month: monthName }),
        body: t('Every order with one of our products is counted here, with your margin.'),
    };
}

/**
 * The month's total against the previous month: over the same days while the month is running, else whole against whole.
 *
 * @param shown The month's report.
 * @returns The comparison.
 */
export function compareWithPrevious(shown: SalesReport): SalesComparison {
    const isRunning = shown.through < shown.days_in_month;
    const compareTo = shown.previous ? (isRunning ? shown.previous.same_days_total : shown.previous.total) : null;

    return {
        isRunning,
        percent: compareTo && compareTo > 0 ? Math.round(((shown.total - compareTo) / compareTo) * 100) : null,
        previousName: shown.previous ? monthLabel(shown.previous.month, 'name') : '',
    };
}

/**
 * The date of a day of the month.
 *
 * @param month The month, 'YYYY-MM'.
 * @param index The day's zero-based index.
 * @returns The date.
 */
export function dayOfMonth(month: string, index: number): Date {
    const [year, monthNumber] = month.split('-').map(Number);

    return new Date(year, monthNumber - 1, index + 1);
}

/**
 * What the sales card shows for a month.
 *
 * @param status The host's answer state.
 * @param shown The report for the month on screen, or null.
 * @param error The host's error message.
 * @param monthName The month's name.
 * @param hasNextStep Whether setup is still incomplete.
 * @returns The example chart's message, or the report with its comparison.
 */
export function salesCardContent(
    status: SalesStatus,
    shown: SalesReport | null,
    error: string,
    monthName: string,
    hasNextStep: boolean,
): SalesCardContent {
    if (!shown || shown.total <= 0) {
        return { kind: 'empty', ...ghostMessage(status, shown, error, monthName, hasNextStep) };
    }

    return { kind: 'sales', shown, comparison: compareWithPrevious(shown) };
}
