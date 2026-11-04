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

import type { Platform } from '../../../../core/src/index';
import { msg, t } from '../../i18n/index';
import type { SyncWarningKind } from '../../layout/sync-warning-model';
import { slowImportDays, type ImportFigure } from '../../lib/import-figure';
import { platformWords } from '../../lib/platform-words';

import type { HomePayload, PendingAction, SetupStep } from './api';
import { monthLabel, shiftMonth, type HostSales, type SalesReport } from './sales';

/** What each setup step's button says: a verb that names the job. */
export const STEP_ACTION: Record<string, string> = {
    categories: msg('Choose categories'),
    distributors: msg('Choose distributors'),
    pricing: msg('Add a pricing rule'),
};

/** The attention items that stop the setup itself, shown above the checklist as well. */
const SETUP_BLOCKING_KEYS: readonly string[] = ['updates-paused'];

/** The attention item that repeats each warning the shell shows above the tabs. */
const WARNING_ITEM_KEYS: Record<SyncWarningKind, string | null> = {
    paused: 'updates-paused',
    stopped: null,
    quiet: null,
};

/** How far setup has come: the steps, how many are done, the first still open, and a percentage for the bar. */
export type SetupProgress = {
    steps: SetupStep[];
    doneCount: number;
    nextKey: string | null;
    percent: number;
};

/** Everything the Home board shows, worked out from the payload, the chosen month and the host's sales answer. */
export type HomeFigures = {
    isSettingUp: boolean;
    setup: SetupProgress;
    /** The first unfinished setup step, named by its action, for the sales card. */
    nextStep: { label: string; to: string } | null;
    /** What the owner can fix: the critical and warning items. */
    actions: PendingAction[];
    /** Information that needs no fixing, shown as a quiet line. */
    notes: PendingAction[];
    /** The attention items shown above the checklist while setup is open. */
    setupAlerts: PendingAction[];
    criticalCount: number;
    /** The host's report, only when it is for the month on screen. */
    report: SalesReport | null;
    hasSales: boolean;
    /** The earliest month the picker may step back to. */
    earliestMonth: string;
    /** "October 1 to 9 so far" or "All of September". */
    period: string;
    marginPercent: number | null;
};

/**
 * The setup list's progress.
 *
 * @param steps The steps the backend sent, in order.
 * @returns The steps with the done count, the first open step's key and the percentage done.
 */
export function setupProgress(steps: SetupStep[]): SetupProgress {
    const doneCount = steps.filter(step => step.done).length;
    const nextKey = steps.find(step => !step.done)?.key ?? null;
    const percent = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

    return { steps, doneCount, nextKey, percent };
}

/**
 * Where an item's in-portal link goes: its route, with the filters it carries as the query string.
 *
 * @param cta The item's call to action.
 * @returns The path to link to, `/` when the item names no route.
 */
export function ctaTarget(cta: PendingAction['cta']): string {
    const route = cta.to ?? '/';
    const query = new URLSearchParams(cta.query ?? {}).toString();

    return query === '' ? route : `${route}?${query}`;
}

/**
 * What Home says about an import that crawls.
 *
 * @param importing How far the store's products got.
 * @param startedAt When the import started, or null when the store did not say.
 * @param platform The host's platform.
 * @param now The time now, in milliseconds.
 * @returns The note, or null while it is not slow or its pace is not known.
 */
export function slowImportNote(importing: ImportFigure, startedAt: string | null, platform: Platform, now: number): string | null {
    const days = slowImportDays(importing, startedAt, now);

    if (days === null) return null;

    return `${t('This is going slowly: at this pace, about {days} days.', { days })} ${t(platformWords(platform).slowAdvice)}`;
}

/**
 * "Three things", counted from the steps the backend sent.
 *
 * @param count How many steps there are.
 * @returns The phrase that opens the checklist's description.
 */
export function thingsToDo(count: number): string {
    const words = [t('One thing'), t('Two things'), t('Three things'), t('Four things'), t('Five things'), t('Six things')];

    return words[count - 1] ?? t('{count} things', { count });
}

/**
 * The margin over the sales that carry a cost, as a whole percentage.
 *
 * @param report The month's report, or null.
 * @returns The percentage, or null when no sold product carried a cost.
 */
export function marginPercent(report: SalesReport | null): number | null {
    return report && report.cost !== null && report.cost_sales > 0
        ? Math.round(((report.cost_sales - report.cost) / report.cost_sales) * 100)
        : null;
}

/** The attention item for a first import that stopped, as the backend names it. */
const IMPORT_STOPPED_KEY = 'import-stopped';

/**
 * The figures the Home board renders.
 *
 * @param data The Home payload.
 * @param month The month on screen, 'YYYY-MM'.
 * @param currentMonth The calendar month today, 'YYYY-MM'.
 * @param sales The host's answer for the month on screen.
 * @param shownWarning The warning the shell shows above the tabs, whose attention item is left out; null for none.
 * @param syncStatus The first import's status as the store says it now, or null where the store did not say. The check-in behind the attention list can be up to an hour old.
 * @returns The derived figures.
 */
export function homeFigures(data: HomePayload, month: string, currentMonth: string, sales: HostSales, shownWarning: SyncWarningKind | null = null, syncStatus: string | null = null): HomeFigures {
    const remaining = data.setup.filter(step => !step.done);
    const nextStep = remaining[0] ?? null;
    const repeatedKey = shownWarning ? WARNING_ITEM_KEYS[shownWarning] : null;
    const importHasResumed = syncStatus !== null && syncStatus !== 'failed';
    const listed: PendingAction[] = (data.actions ?? []).filter(action => action.key !== repeatedKey && !(importHasResumed && action.key === IMPORT_STOPPED_KEY));
    const actions = listed.filter(action => action.severity !== 'info');
    const report = sales.report && sales.report.month === month ? sales.report : null;
    const isRunning = report ? report.through < report.days_in_month : false;

    return {
        isSettingUp: remaining.length > 0,
        setup: setupProgress(data.setup),
        nextStep: nextStep ? { label: nextStep.key in STEP_ACTION ? t(STEP_ACTION[nextStep.key]) : nextStep.label, to: nextStep.to } : null,
        actions,
        notes: listed.filter(action => action.severity === 'info'),
        setupAlerts: actions.filter(action => SETUP_BLOCKING_KEYS.includes(action.key)),
        criticalCount: actions.filter(action => action.severity === 'critical').length,
        report,
        hasSales: report !== null && report.total > 0,
        earliestMonth: report?.first_month ?? sales.report?.first_month ?? shiftMonth(currentMonth, -12),
        period: isRunning
            ? t('{month} 1 to {day} so far', { month: monthLabel(month, 'name'), day: String(report?.through) })
            : t('All of {month}', { month: monthLabel(month, 'name') }),
        marginPercent: marginPercent(report),
    };
}
