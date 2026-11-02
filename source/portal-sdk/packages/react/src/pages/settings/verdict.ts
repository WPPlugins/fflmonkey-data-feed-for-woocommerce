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
import { t, tn } from '../../i18n/index';
import { dayOf, elapsed, hoursSince, timeAgo } from '../../lib/time-ago';

import type { PortalSubscription } from './billing-api';
import { isStoppedByPause } from './feed-card-model';
import type { StoreHealth } from './health-api';
import { importProgress } from './import-progress';

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'neutral';

/** The one button the verdict offers, when there is something to do about it. */
export type VerdictAction = 'update-card' | 'resume-updates' | 'check-connection';

export type Verdict = {
    tone: Tone;
    title: string;
    detail: string;
    action: VerdictAction | null;
    /** True when the verdict is that the first import stopped, so the import's own line need not say it again. */
    isImportStop?: boolean;
};

export type VerdictInput = {
    /** Null when the host cannot read the store (an older plugin, or the hosted shell). */
    facts: StoreFacts | null;
    /** Undefined while loading, or when the backend has no health endpoint. */
    health: StoreHealth | undefined;
    healthLoading: boolean;
    subscription: PortalSubscription | undefined;
    now: number;
};

type VerdictCheck = (input: VerdictInput) => Verdict | null;

const FAILING = new Set(['past_due', 'unpaid']);

/** The checks in order of importance; the first that applies is the verdict. */
const CHECKS: VerdictCheck[] = [
    notConnected,
    updateKeyMissing,
    paymentFailing,
    licenceStopped,
    updatesPaused,
    importStopped,
    importStuck,
    stillChecking,
    storeQuiet,
    deliveriesFailing,
    importPaused,
    importRunning,
    importNotStarted,
    healthUnknown,
];

/**
 * The one sentence at the top of Settings: are prices and stock reaching this store, and if not, why.
 *
 * @param input The store's facts, the backend's health, billing, and the time now; each may be missing.
 * @returns The most important verdict that applies.
 */
export function storeVerdict(input: VerdictInput): Verdict {
    for (const check of CHECKS) {
        const verdict = check(input);

        if (verdict !== null) return verdict;
    }

    return allGood(input);
}

function notConnected({ facts }: VerdictInput): Verdict | null {
    if (!facts || facts.connected) return null;

    return {
        tone: 'bad',
        title: t('This store is not connected'),
        detail: t('Nothing reaches it until it is set up again from the Data Feed page.'),
        action: null,
    };
}

/** A connected store without its update key refuses every delivery, however well the rest runs. */
function updateKeyMissing({ facts }: VerdictInput): Verdict | null {
    if (!facts || !facts.connected || facts.webhook_secret_set) return null;

    return {
        tone: 'bad',
        title: t('This store has no update key'),
        detail: t('Every update we send it is refused. Reconnect it under Connection, below.'),
        action: null,
    };
}

function paymentFailing({ subscription }: VerdictInput): Verdict | null {
    if (!subscription || subscription.billing_status === null || !FAILING.has(subscription.billing_status)) return null;

    return {
        tone: 'bad',
        title: t('Your payment is failing'),
        detail:
            (subscription.past_due_since ? t('Since {day}.', { day: dayOf(subscription.past_due_since) }) + ' ' : '')
            + t('Update your card, or the products we sent are set to draft when the subscription ends.'),
        action: subscription.can_manage ? 'update-card' : null,
    };
}

function licenceStopped({ facts }: VerdictInput): Verdict | null {
    if (!facts || (facts.license_status !== 'suspended' && facts.license_status !== 'canceled')) return null;

    return {
        tone: 'bad',
        title: facts.license_status === 'suspended' ? t('Your licence is suspended') : t('Your licence is cancelled'),
        detail: t('Prices and stock have stopped updating. The plan at the top of this page says why.'),
        action: null,
    };
}

/** While paused the backend refuses the import, so resuming updates is the fix, and the verdict says so. */
function updatesPaused({ facts, health, now }: VerdictInput): Verdict | null {
    const updates = health?.updates;

    if (!updates?.paused) return null;

    const sync = facts?.sync;
    const since = updates.paused_since;
    const isOld = since !== null && hoursSince(since, now) >= 24;
    const isImportBlocked = sync !== undefined && (sync.status === 'failed' || sync.stalled);

    return {
        tone: 'warn',
        title: since ? t('Updates paused {when}', { when: timeAgo(since, now) }) : t('Updates are paused'),
        detail: (isOld && since
            ? t("Paused by you on {day}. Your store keeps what it has, but its prices and stock are {age} old: you may be selling items your distributors no longer have, or under today's cost.", { day: dayOf(since), age: elapsed(since, now) })
            : t('Your store keeps what it has. Nothing new arrives until you resume.'))
            + (isImportBlocked ? ' ' + t('Your first import cannot continue until you resume.') : ''),
        action: 'resume-updates',
    };
}

function importStopped({ facts }: VerdictInput): Verdict | null {
    const sync = standingImport(facts);

    if (sync?.status !== 'failed') return null;

    const progress = importProgress(sync.imported, sync.total);

    return {
        tone: 'bad',
        title: t('Your first import stopped'),
        detail: isStoppedByPause(sync)
            ? t('It stopped at {progress} while updates were paused.', { progress })
                + (sync.can_resume ? ' ' + t('It carries on by itself within the hour, or restart it now under More actions.') : '')
            : t('It stopped at {progress}.', { progress })
                + (sync.last_error ? ' ' + t('The last error: {error}', { error: clip(sync.last_error) }) : '')
                + (sync.can_resume ? ' ' + t('You can restart it under More actions.') : ''),
        action: null,
        isImportStop: true,
    };
}

function importStuck({ facts }: VerdictInput): Verdict | null {
    const sync = standingImport(facts);

    if (!sync?.stalled) return null;

    return {
        tone: 'warn',
        title: t('Your first import is stuck'),
        detail: t('No progress for over 15 minutes, at {progress}. It restarts by itself, or restart it now under More actions.', { progress: importProgress(sync.imported, sync.total) }),
        action: null,
    };
}

function stillChecking({ health, healthLoading }: VerdictInput): Verdict | null {
    if (health !== undefined || !healthLoading) return null;

    return { tone: 'neutral', title: t('Checking your store…'), detail: '', action: null };
}

function storeQuiet({ health, now }: VerdictInput): Verdict | null {
    if (!health?.store.quiet || !health.store.last_seen_at) return null;

    return {
        tone: 'warn',
        title: t('Your store has not checked in for {age}', { age: elapsed(health.store.last_seen_at, now) }),
        detail: t('Its scheduled tasks (WP-Cron) have probably stopped, so prices and stock may be falling behind. Ask whoever looks after your site to check that WP-Cron runs.'),
        action: 'check-connection',
    };
}

function deliveriesFailing({ health, now }: VerdictInput): Verdict | null {
    const updates = health?.updates;

    if (!updates || !(updates.failures_24h > 0)) return null;

    const failures = updates.failures_24h;

    return {
        tone: 'warn',
        title: t('Some updates are not reaching your store'),
        detail: tn('{count} update failed in the last day.', '{count} updates failed in the last day.', failures, { count: failures.toLocaleString('en-US') })
            + (updates.last_delivered_at ? ' ' + t('The last one that arrived was {when}.', { when: timeAgo(updates.last_delivered_at, now) }) : '')
            + ' ' + t('Check the connection, or contact support.'),
        action: 'check-connection',
    };
}

function importPaused({ facts }: VerdictInput): Verdict | null {
    const sync = standingImport(facts);

    if (sync?.status !== 'paused') return null;

    return {
        tone: 'info',
        title: t('Your first import is paused'),
        detail: t('Paused at {progress}.', { progress: importProgress(sync.imported, sync.total) }),
        action: null,
    };
}

function importRunning({ facts }: VerdictInput): Verdict | null {
    const sync = standingImport(facts);

    if (!sync?.is_running) return null;

    return {
        tone: 'info',
        title: t('Importing your products'),
        detail: t('{progress} so far.', { progress: capitalise(importProgress(sync.imported, sync.total)) }),
        action: null,
    };
}

function importNotStarted({ facts }: VerdictInput): Verdict | null {
    const sync = standingImport(facts);

    if (!sync || sync.has_started) return null;

    return {
        tone: 'info',
        title: t('Your first import has not started'),
        detail: t('It starts on its own within the hour.'),
        action: null,
    };
}

/** An older backend, or the endpoint failed: say only what is known. */
function healthUnknown({ facts, health }: VerdictInput): Verdict | null {
    if (health !== undefined) return null;

    return {
        tone: facts ? 'ok' : 'neutral',
        title: facts ? t('Your store is connected') : t('Your store'),
        detail: t('Update details are not available right now.'),
        action: null,
    };
}

/** Products are counted; distributors never are. */
function allGood({ facts, health, now }: VerdictInput): Verdict {
    const sync = standingImport(facts);
    const updates = health?.updates;
    const products = sync?.is_complete ? ' · ' + t('{count} products', { count: sync.imported.toLocaleString('en-US') }) : '';

    return {
        tone: 'ok',
        title: t('Prices and stock are updating'),
        detail: (updates?.last_delivered_at
            ? t('Last update received {when}', { when: timeAgo(updates.last_delivered_at, now) })
            : t('Connected. Nothing has needed sending yet')) + products,
        action: null,
    };
}

/** The first import's facts, none while the merchant's removal stands: nothing imports until they bring the products back. */
function standingImport(facts: StoreFacts | null): StoreFacts['sync'] | undefined {
    return facts?.catalogue_removed ? undefined : facts?.sync;
}

/** Up to 140 characters of a raw backend error, on one line. */
function clip(text: string): string {
    const line = text.replace(/\s+/g, ' ').trim();

    return line.length > 140 ? `${line.slice(0, 139)}…` : line;
}

function capitalise(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}
