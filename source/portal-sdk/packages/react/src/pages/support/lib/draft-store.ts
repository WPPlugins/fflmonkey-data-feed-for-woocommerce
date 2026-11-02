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

import { discardSupportUpload, uploadSupportFile } from '../api';
import { NO_DRAFT, type Draft, type DraftFile, type Drafts } from './draft';
import { checkFiles } from './files';
import { t } from '../../../i18n/index';
import { REFERENCE_HEADER, withReference } from '../../../lib/request-failure';

let fileCounter = 0;

/** The drafts behind `useDrafts`: one per ticket, their files uploading one per request as they are attached. */
export class DraftStore implements Drafts {
    private readonly drafts = new Map<string, Draft>();

    private readonly uploads = new Map<string, AbortController>();

    /**
     * @param redraw Called after every change, so the screen renders it.
     */
    constructor(private readonly redraw: () => void) {}

    /**
     * The draft of a ticket.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @returns Its draft, empty when nothing was typed.
     */
    get(draftKey: string): Draft {
        return this.drafts.get(draftKey) ?? NO_DRAFT;
    }

    /**
     * Replaces the draft's words.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @param text The words as typed.
     */
    setText(draftKey: string, text: string): void {
        this.change(draftKey, draft => ({ ...draft, text }));
    }

    /**
     * Adds the files a message may carry and starts uploading them.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @param picked The files chosen, dropped or pasted.
     * @returns Why the first refused file was left out, or null when all were taken.
     */
    attach(draftKey: string, picked: File[]): string | null {
        const { accepted, refused } = checkFiles(this.get(draftKey).files.length, picked);
        const added = accepted.map(newDraftFile);

        if (added.length > 0) {
            this.change(draftKey, draft => ({ ...draft, files: [...draft.files, ...added] }));
            added.forEach(item => this.start(draftKey, item));
        }

        return refused;
    }

    /**
     * Takes a file out of the draft, stopping its upload or discarding the upload it finished.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @param fileKey The file's key.
     */
    remove(draftKey: string, fileKey: string): void {
        const found = this.get(draftKey).files.find(file => file.key === fileKey);

        if (found) {
            this.uploads.get(found.key)?.abort();
            this.uploads.delete(found.key);
            if (found.id !== null) discardSupportUpload(found.id);
        }

        this.change(draftKey, draft => ({ ...draft, files: draft.files.filter(file => file.key !== fileKey) }));
    }

    /**
     * Uploads a failed or finished file again.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @param fileKey The file's key.
     */
    retry(draftKey: string, fileKey: string): void {
        const found = this.get(draftKey).files.find(file => file.key === fileKey);
        if (found && found.state !== 'uploading') this.uploadAgain(draftKey, found);
    }

    /**
     * Forgets the draft once its message was sent.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     */
    sent(draftKey: string): void {
        this.drafts.delete(draftKey);
        this.redraw();
    }

    /**
     * Uploads every file in the draft again.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     */
    reupload(draftKey: string): void {
        this.get(draftKey).files.forEach(file => this.uploadAgain(draftKey, file));
    }

    /** Stops every upload still running. */
    abortAll(): void {
        this.uploads.forEach(controller => controller.abort());
    }

    /**
     * Replaces a draft and redraws.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @param next The draft from the one held.
     */
    private change(draftKey: string, next: (draft: Draft) => Draft): void {
        this.drafts.set(draftKey, next(this.get(draftKey)));
        this.redraw();
    }

    /**
     * Changes some fields of one file in a draft.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @param fileKey The file's key.
     * @param fields The fields that change.
     */
    private patchFile(draftKey: string, fileKey: string, fields: Partial<DraftFile>): void {
        this.change(draftKey, draft => ({ ...draft, files: draft.files.map(file => (file.key === fileKey ? { ...file, ...fields } : file)) }));
    }

    /**
     * Uploads one file, reporting whole percents as it goes, and records how it ended.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @param item The file to upload.
     */
    private start(draftKey: string, item: DraftFile): void {
        const controller = new AbortController();
        let shownPercent = 0;
        this.uploads.set(item.key, controller);

        uploadSupportFile(item.file, controller.signal, fraction => {
            const percent = Math.floor(fraction * 100);
            if (percent === shownPercent) return;
            shownPercent = percent;
            this.patchFile(draftKey, item.key, { progress: percent / 100 });
        })
            .then(id => this.patchFile(draftKey, item.key, { state: 'ready', progress: 1, id }))
            .catch((error: unknown) => {
                if (!controller.signal.aborted) this.patchFile(draftKey, item.key, { state: 'failed', error: uploadFailure(error) });
            })
            .finally(() => this.uploads.delete(item.key));
    }

    /**
     * Puts a file back to the start and uploads it again.
     *
     * @param draftKey The ticket's code, or `NEW_TICKET`.
     * @param file The file.
     */
    private uploadAgain(draftKey: string, file: DraftFile): void {
        const fresh: DraftFile = { ...file, state: 'uploading', progress: 0, id: null, error: null };
        this.patchFile(draftKey, file.key, fresh);
        this.start(draftKey, fresh);
    }
}

/**
 * A file just attached, about to upload.
 *
 * @param file The file.
 * @returns Its draft entry, keyed uniquely for this page load.
 */
function newDraftFile(file: File): DraftFile {
    return { key: `file-${++fileCounter}`, file, state: 'uploading', progress: 0, id: null, error: null };
}

/**
 * What a failed upload says, from the server's status; an unexpected failure carries its reference.
 *
 * @param error What the upload rejected with.
 * @returns A short reason.
 */
export function uploadFailure(error: unknown): string {
    const response = (error as { response?: { status?: number; headers?: Record<string, unknown> } } | null)?.response;
    const status = response?.status;

    if (status === 413) return t('Too large to upload');
    if (status === 422) return t('This file was refused');
    if (status === 429) return t('Too many uploads this hour');
    if (status === undefined) return t('Upload interrupted');

    return withReference(t('Upload failed'), { status, reference: response?.headers?.[REFERENCE_HEADER] });
}
