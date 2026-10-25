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


import { useEffect, useMemo, useRef, useState } from 'react';

import { fetchDealerDocuments } from './api';
import { batchLine, countBatch } from './batch-line';
import type { BatchEntry } from './dealer-documents-model';
import { UploadQueue } from './upload-queue';

/** How often the files being read are asked about. */
const FOLLOW_EVERY_MS = 4000;

/** The most ids one question names. */
const IDS_PER_QUESTION = 100;

/**
 * The store's drops on the Dealer licences tab: the files, sent and followed while they are read, and the line that
 * counts them.
 *
 * @param onFinished Called when a drop has been sent and read, so the list is asked for again.
 * @returns The files, the line, and how to add a drop's files.
 */
export function useCollectionUpload(onFinished: () => void) {
    const [entries, setEntries] = useState<BatchEntry[]>([]);
    const queueRef = useRef<UploadQueue | null>(null);
    queueRef.current ??= new UploadQueue(setEntries);
    const queue = queueRef.current;

    useEffect(() => () => queue.dispose(), [queue]);
    useFollowReading(queue, entries, onFinished);

    const line = useMemo(() => (entries.length ? batchLine(countBatch(entries)) : null), [entries]);

    return { entries, line, addFiles: (files: File[]) => queue.add(files) };
}

/**
 * Asks about the files being read every few seconds while the page is in view, until each is read; a failed question
 * stops the asking until the next drop. Calls `onFinished` once a drop is sent and read.
 *
 * @param queue The drops.
 * @param entries The files, as last reported.
 * @param onFinished Called once every file sent has been read.
 */
function useFollowReading(queue: UploadQueue, entries: BatchEntry[], onFinished: () => void): void {
    const isSending = entries.some(entry => entry.phase === 'waiting' || entry.phase === 'uploading');
    const isFollowing = queue.unsettledIds().length > 0;
    const hasFinished = entries.length > 0 && !isSending && !isFollowing;
    const [hasFailedToFollow, setHasFailedToFollow] = useState(false);
    const hasReported = useRef(false);
    const onFinishedRef = useRef(onFinished);
    onFinishedRef.current = onFinished;

    useEffect(() => {
        if (!isSending) return;
        hasReported.current = false;
        setHasFailedToFollow(false);
    }, [isSending]);

    useEffect(() => {
        if (!hasFinished || hasReported.current) return;
        hasReported.current = true;
        onFinishedRef.current();
    }, [hasFinished]);

    useEffect(() => {
        if (!isFollowing || hasFailedToFollow) return undefined;
        let timer: ReturnType<typeof setTimeout> | null = null;
        let isStopped = false;

        const ask = async () => {
            timer = null;
            if (document.visibilityState === 'hidden') return;
            const ids = queue.unsettledIds().slice(0, IDS_PER_QUESTION);
            if (ids.length === 0) return;
            try {
                const answers = await fetchDealerDocuments(ids);
                if (isStopped) return;
                queue.refresh(answers);
                schedule();
            } catch {
                if (!isStopped) setHasFailedToFollow(true);
            }
        };
        const schedule = () => {
            if (timer === null && !isStopped) timer = setTimeout(() => void ask(), FOLLOW_EVERY_MS);
        };
        const onVisibility = () => {
            if (document.visibilityState !== 'hidden') schedule();
        };

        schedule();
        document.addEventListener('visibilitychange', onVisibility);

        return () => {
            isStopped = true;
            if (timer !== null) clearTimeout(timer);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [isFollowing, hasFailedToFollow, queue]);
}
