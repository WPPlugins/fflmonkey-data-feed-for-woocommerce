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

import type { StoreFacts, StoreReadiness, StoreSyncFacts } from '../../../core/src/index';
import { t } from '../i18n/index';
import type { HomePayload } from '../pages/home/api';
import { utc } from '../pages/settings/feed-card-model';

/** How long an import has to have run before its pace says anything. */
const SLOW_AFTER_HOURS = 2;

/** How many days still to go counts as slow. */
const SLOW_DAYS = 2;

/** How far the store's products got, the one figure every screen shows. */
export type ImportFigure = {
    /** The products published in the store, or null when nobody has said. */
    inStore: number | null;
    /** What the licence would sell, which is what the import sets out to bring. */
    total: number;
    isFinished: boolean;
    /** Stopped, paused or stuck, so nothing is arriving now. */
    isHeld: boolean;
    /** The merchant removed the products and has not brought them back. */
    isRemoved: boolean;
};

/**
 * The figure, from the store's own count when it answers, else its last heartbeat's, else the first import's count.
 *
 * @param home The Home payload's feed and store.
 * @param readiness The store's answer, or null.
 * @param facts The store's facts, or null where the host holds none.
 * @returns The figure.
 */
export function importFigure(home: Pick<HomePayload, 'feed' | 'store'>, readiness: StoreReadiness | null, facts: StoreFacts | null): ImportFigure {
    const sync = facts?.sync ?? null;
    const status = sync?.status ?? home.store.sync_status;
    const inStore = readiness?.products_published ?? home.store.products_published ?? sync?.imported ?? home.store.sync_imported ?? null;
    const total = home.feed.visible;
    const hasReachedTotal = inStore !== null && total > 0 && inStore >= total;

    return {
        inStore,
        total,
        isFinished: status === 'complete' || hasReachedTotal,
        isHeld: status === 'paused' || status === 'failed' || sync?.stalled === true,
        isRemoved: facts?.catalogue_removed === true,
    };
}

/**
 * The first import's facts with the store's own counts in them, so what reads them says what Home says.
 *
 * @param sync The first import's facts.
 * @param figure The figure, or null before it is known.
 * @returns The facts, unchanged when the figure says nothing.
 */
export function withStoreCounts(sync: StoreSyncFacts, figure: ImportFigure | null): StoreSyncFacts {
    if (figure === null || figure.inStore === null) return sync;

    return { ...sync, imported: figure.inStore, total: figure.total > 0 ? figure.total : sync.total };
}

/**
 * How far along the import is, for its line: never empty, so it reads as started.
 *
 * @param figure The figure.
 * @returns A whole percentage from 1 to 100.
 */
export function importPercent(figure: ImportFigure): number {
    if (figure.total <= 0) return 1;

    return Math.min(100, Math.max(1, Math.round(((figure.inStore ?? 0) / figure.total) * 100)));
}

/**
 * How many days the import would still take at its pace so far, once that is slow enough to say.
 *
 * @param figure The figure.
 * @param startedAt When the import started, or null when the store did not say.
 * @param now The time now, in milliseconds.
 * @returns The days, or null while it is not slow or its pace is not known.
 */
export function slowImportDays(figure: ImportFigure, startedAt: string | null, now: number): number | null {
    if (startedAt === null || figure.isFinished || figure.isHeld || figure.isRemoved || figure.total <= 0) return null;

    const started = Date.parse(utc(startedAt));
    const hours = (now - started) / 3_600_000;
    const inStore = figure.inStore ?? 0;

    if (!Number.isFinite(hours) || hours < SLOW_AFTER_HOURS || inStore <= 0) return null;

    const days = (figure.total - inStore) / (inStore / hours) / 24;

    return days >= SLOW_DAYS ? Math.ceil(days) : null;
}

/**
 * How far the products got, in words.
 *
 * @param importing The figure.
 * @returns The sentence.
 */
export function importSentence(importing: ImportFigure): string {
    if (importing.total <= 0) return t('They start arriving as soon as they are priced.');

    return t('{count} of {total} are on your website so far.', {
        count: (importing.inStore ?? 0).toLocaleString('en-US'),
        total: importing.total.toLocaleString('en-US'),
    });
}
