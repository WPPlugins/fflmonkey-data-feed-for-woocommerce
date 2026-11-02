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

import type { StoreFacts } from '../../../../core/src/index';
import { t } from '../../i18n/index';
import { capitalise } from '../../lib/capitalise';
import { dayOf, timeAgo } from '../../lib/time-ago';

import { importState, isStoppedByPause, utc } from './feed-card-model';
import type { StoreHealth } from './health-api';
import type { Verdict } from './verdict';

/** How much of the verdict This store shows: all of it, its detail alone, or none (the facts say it). */
export type VerdictDisplay = 'sentence' | 'detail' | 'hidden';

/** One fact in This store's list: its label, its value in a tone, and what follows the value. */
export type StoreFact = { label: string; value: string; tone: 'ok' | 'warn' | null; after: string | null };

export type StoreCardFactsInput = {
    verdict: Verdict;
    /** Undefined while loading, or when the backend has no health endpoint. */
    health: StoreHealth | undefined;
    /** The store's import, once the store has been read. */
    sync: StoreFacts['sync'] | null;
    now: number;
};

/**
 * How much of the verdict This store shows: none when prices and stock are updating, its detail when paused, all of
 * it otherwise.
 *
 * @param input The verdict and the backend's health.
 * @returns The display.
 */
export function verdictDisplay({ verdict, health }: Pick<StoreCardFactsInput, 'verdict' | 'health'>): VerdictDisplay {
    if (verdict.action === 'resume-updates') return 'detail';
    if (isUpdating(verdict, health)) return 'hidden';

    return 'sentence';
}

/**
 * The facts This store lists, in order, each only when it is known.
 *
 * @param input The verdict, the backend's health, the store's import and the time now.
 * @returns The facts.
 */
export function storeCardFacts({ verdict, health, sync, now }: StoreCardFactsInput): StoreFact[] {
    const facts: StoreFact[] = [];
    const isComplete = sync !== null && importState(sync) === 'complete';
    const pausedSince = health?.updates.paused_since ?? null;
    const lastDelivered = health?.updates.last_delivered_at ?? null;

    if (isUpdating(verdict, health)) facts.push(fact(t('Prices and stock'), t('updating'), 'ok'));
    if (verdict.action === 'resume-updates') {
        facts.push(fact(t('Prices and stock'), t('paused'), 'warn', pausedSince !== null ? timeAgo(pausedSince, now) : null));
    }
    if (isComplete) facts.push(fact(t('Products'), sync.imported.toLocaleString('en-US')));
    if (lastDelivered !== null) facts.push(fact(t('Last update received'), timeAgo(lastDelivered, now)));
    if (isComplete) facts.push(fact(t('First import'), firstImportValue(sync)));

    return facts;
}

/**
 * Whether the import's own line is shown: until the first import has finished, when the facts say it.
 *
 * @param sync The store's import, once the store has been read.
 * @returns True when the line is shown.
 */
export function isImportLineShown(sync: StoreFacts['sync'] | null, verdict: Verdict): boolean {
    if (sync !== null && verdict.isImportStop === true && isStoppedByPause(sync)) return false;

    return sync === null || importState(sync) !== 'complete';
}

/**
 * Whether the verdict is that prices and stock are updating, with a delivery to date.
 *
 * @param verdict The verdict.
 * @param health The backend's health, if read.
 * @returns True when the facts can say it instead.
 */
function isUpdating(verdict: Verdict, health: StoreHealth | undefined): boolean {
    return verdict.tone === 'ok' && verdict.action === null && health !== undefined && health.updates.last_delivered_at !== null;
}

/**
 * When the first import finished, as the list says it.
 *
 * @param sync The store's finished import.
 * @returns "finished Oct 15", or "finished" when the store did not say when.
 */
function firstImportValue(sync: StoreFacts['sync']): string {
    return sync.last_page_at ? t('finished {day}', { day: dayOf(utc(sync.last_page_at)) }) : t('finished');
}

/**
 * One fact, its value starting with a capital.
 *
 * @param label Its label.
 * @param value Its value.
 * @param tone The value's tone, if it has one.
 * @param after What follows the value, if anything.
 * @returns The fact.
 */
function fact(label: string, value: string, tone: StoreFact['tone'] = null, after: string | null = null): StoreFact {
    return { label, value: capitalise(value), tone, after };
}
