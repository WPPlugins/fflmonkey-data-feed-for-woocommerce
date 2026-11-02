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


import { t } from '../../i18n/index';
import { REFERENCE_HEADER, withReference } from '../../lib/request-failure';

import { sendDealerDocument, type FflContribution } from './api';
import { isUnsettled, type BatchEntry } from './dealer-documents-model';
import { isReadable, isSystemFile } from './dropped-files';

/** Files sent at once. */
const SENDING_AT_ONCE = 2;

/** A wait past this, in seconds, is the day's cap rather than the minute's limit, when the answer does not say which. */
const DAY_CAP_AFTER_SECONDS = 300;

/** What a refused send answered that the queue acts on: the limit it hit is `minute` or `day` on a 429. */
type SendFailure = { status: number | undefined; limit: string | null; retryAfterSeconds: number | null; reference: unknown };

/**
 * Reads what a failed send answered.
 *
 * @param error What the send rejected with.
 * @returns Its status, how long to wait before sending again, and its reference.
 */
function readFailure(error: unknown): SendFailure {
    const response = (error as { response?: { status?: number; headers?: Record<string, unknown>; data?: { limit?: unknown } } } | null)?.response;
    const retryAfter = Number(response?.headers?.['retry-after']);

    return {
        status: response?.status,
        limit: typeof response?.data?.limit === 'string' ? response.data.limit : null,
        retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
        reference: response?.headers?.[REFERENCE_HEADER],
    };
}

/**
 * Why a file was not sent, from what the server answered.
 *
 * @param failure The failure.
 * @returns The reason in the merchant's words.
 */
function failureWords(failure: SendFailure): string {
    if (failure.status === 422) return t('Only PDF, PNG, JPG and WEBP files up to 10 MB are read.');
    if (failure.status === undefined) return t('FFL Monkey could not be reached.');

    return withReference(t('FFL Monkey could not take it.'), { status: failure.status, reference: failure.reference });
}

/**
 * The files of the store's drops, newest drop first: each sent on its own, two at a time, waiting out the minute's
 * limit and stopping at the day's cap. Holds no React: it reports every change to `onChange`.
 */
export class UploadQueue {
    private entries: BatchEntry[] = [];

    private sending = 0;

    private pausedUntil = 0;

    private timer: ReturnType<typeof setTimeout> | null = null;

    private readonly aborts = new Set<AbortController>();

    private counter = 0;

    /**
     * @param onChange Called with the files whenever one changes.
     */
    constructor(private readonly onChange: (entries: BatchEntry[]) => void) {}

    /**
     * The files as they stand.
     *
     * @returns The files.
     */
    current(): BatchEntry[] {
        return this.entries;
    }

    /**
     * The ids of the files sent and still being read.
     *
     * @returns The ids.
     */
    unsettledIds(): number[] {
        return this.entries.flatMap(entry => (entry.phase === 'sent' && entry.contribution !== null && isUnsettled(entry.contribution) ? [entry.contribution.id] : []));
    }

    /**
     * Adds a drop's files and starts sending them. A system's own files are left out; a file that is not a PDF or an
     * image is listed as not sent.
     *
     * @param files The files.
     */
    add(files: File[]): void {
        const added = files.filter(file => !isSystemFile(file)).map((file): BatchEntry => ({
            key: `file-${++this.counter}`,
            file,
            phase: isReadable(file) ? 'waiting' : 'failed',
            contribution: null,
            failure: isReadable(file) ? null : t('Only PDF, PNG, JPG and WEBP files are read.'),
        }));
        if (added.length === 0) return;
        this.write([...added, ...this.entries]);
        this.pump();
    }

    /**
     * Files the latest answers about uploads being read on the files they belong to.
     *
     * @param answers The uploads, as they stand now.
     */
    refresh(answers: FflContribution[]): void {
        const byId = new Map(answers.map(answer => [answer.id, answer]));
        this.write(this.entries.map(entry => {
            const answer = entry.contribution ? byId.get(entry.contribution.id) : undefined;

            return answer ? { ...entry, contribution: answer } : entry;
        }));
    }

    /** Stops every send and timer, for good. */
    dispose(): void {
        this.aborts.forEach(abort => abort.abort());
        if (this.timer !== null) clearTimeout(this.timer);
        this.timer = null;
    }

    /** Sends the next waiting files, as many at once as allowed, unless the minute's limit is being waited out. */
    private pump(): void {
        const wait = this.pausedUntil - Date.now();
        if (wait > 0) {
            this.timer ??= setTimeout(() => {
                this.timer = null;
                this.pump();
            }, wait);

            return;
        }
        while (this.sending < SENDING_AT_ONCE) {
            const next = this.entries.find(entry => entry.phase === 'waiting');
            if (!next) return;
            this.sending += 1;
            this.patch(next.key, { phase: 'uploading' });
            void this.send(next).finally(() => {
                this.sending -= 1;
                this.pump();
            });
        }
    }

    /**
     * Sends one file and files the answer on it.
     *
     * @param entry The file.
     * @returns When it is done.
     */
    private async send(entry: BatchEntry): Promise<void> {
        const abort = new AbortController();
        this.aborts.add(abort);
        try {
            const answer = await sendDealerDocument(entry.file, abort.signal);
            this.patch(entry.key, { phase: answer.duplicate ? 'skipped' : 'sent', contribution: answer.contribution });
        } catch (error) {
            if (!abort.signal.aborted) this.fail(entry, readFailure(error));
        } finally {
            this.aborts.delete(abort);
        }
    }

    /**
     * Acts on a refused file: waits out the minute's limit and sends it again, stops the drop at the day's cap (the 429
     * names it; a wait of hours says the same when it does not), or says why it was not sent.
     *
     * @param entry The file.
     * @param failure What the server answered.
     */
    private fail(entry: BatchEntry, failure: SendFailure): void {
        if (failure.status !== 429) {
            this.patch(entry.key, { phase: 'failed', failure: failureWords(failure) });

            return;
        }
        const seconds = failure.retryAfterSeconds ?? 60;
        const isDayCap = failure.limit === 'day' || (failure.limit === null && seconds > DAY_CAP_AFTER_SECONDS);
        if (isDayCap) {
            const capped = t('Your store has sent the most files FFL Monkey reads in a day. Send the rest tomorrow.');
            this.write(this.entries.map(other => (other.key === entry.key || other.phase === 'waiting' ? { ...other, phase: 'failed', failure: capped } : other)));

            return;
        }
        this.pausedUntil = Date.now() + seconds * 1000;
        this.patch(entry.key, { phase: 'waiting' });
    }

    /**
     * Changes one file.
     *
     * @param key The file's key.
     * @param change What changes.
     */
    private patch(key: string, change: Partial<BatchEntry>): void {
        this.write(this.entries.map(entry => (entry.key === key ? { ...entry, ...change } : entry)));
    }

    /**
     * Keeps the files and reports them.
     *
     * @param next The files.
     */
    private write(next: BatchEntry[]): void {
        this.entries = next;
        this.onChange(next);
    }
}
