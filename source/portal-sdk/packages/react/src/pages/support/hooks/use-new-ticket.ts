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

import { useEffect, useRef, useState, type ClipboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { useHost } from '../../../host/context';
import { useOpenSupportTicketMutation, type SupportProduct } from '../api';
import { NEW_TICKET, uploadsReady, type Drafts } from '../lib/draft';
import { openTicketBody } from '../lib/open-ticket-body';
import { sendFailure } from '../lib/send-failure';
import { t } from '../../../i18n/index';

/**
 * The new-ticket form: the product, subject and words, files uploading, and opening the ticket.
 *
 * @param base The Support screen's own path.
 * @param products The products the store holds a licence for.
 * @param drafts The screen's drafts.
 * @returns The fields, the file picker, what is happening, why a file was refused, and the handlers.
 */
export function useNewTicket(base: string, products: SupportProduct[], drafts: Drafts) {
    const navigate = useNavigate();
    const { support } = useHost();
    const [openTicket, { isLoading: isSending }] = useOpenSupportTicketMutation();
    const [product, setProduct] = useState<SupportProduct>(initialProduct(base, products));
    const [subject, setSubject] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [refusedFile, setRefusedFile] = useState<string | null>(null);
    const filePicker = useRef<HTMLInputElement>(null);
    const refusal = useRef<HTMLParagraphElement>(null);
    const draft = drafts.get(NEW_TICKET);

    useEffect(() => {
        if (refusedFile !== null && typeof refusal.current?.scrollIntoView === 'function') refusal.current.scrollIntoView({ block: 'nearest' });
    }, [refusedFile]);

    const attach = (picked: FileList | File[] | null) => {
        if (picked) setRefusedFile(drafts.attach(NEW_TICKET, Array.from(picked)));
    };

    const submit = async () => {
        const message = draft.text.trim();
        const problem = formProblem(subject, message, uploadsReady(draft));
        if (problem !== null) return setError(problem);
        setError(null);
        setRefusedFile(null);

        try {
            const { ticket } = await openTicket(openTicketBody(products.length > 1 ? product : null, subject, message, draft, support)).unwrap();
            drafts.sent(NEW_TICKET);
            navigate(`${base}/${ticket.code.toLowerCase()}`, { replace: true });
        } catch (failure) {
            const outcome = sendFailure(failure, t('Too many tickets this hour. Try again later.'), t('The ticket could not be sent. Check your connection and try again.'));
            if (outcome.shouldReupload) drafts.reupload(NEW_TICKET);
            setError(outcome.message);
        }
    };

    return {
        draft,
        error,
        refusedFile,
        filePicker,
        refusal,
        product,
        subject,
        isSending,
        isUploading: draft.files.some(file => file.state === 'uploading'),
        setProduct,
        setSubject,
        setMessage: (text: string) => drafts.setText(NEW_TICKET, text),
        attach,
        submit,
        dropFiles: (files: File[]) => setRefusedFile(drafts.attach(NEW_TICKET, files)),
        removeFile: (fileKey: string) => drafts.remove(NEW_TICKET, fileKey),
        retryFile: (fileKey: string) => drafts.retry(NEW_TICKET, fileKey),
        onPaste: (event: ClipboardEvent) => {
            const pasted = Array.from(event.clipboardData?.files ?? []);
            if (pasted.length === 0) return;
            event.preventDefault();
            attach(pasted);
        },
    };
}

/**
 * The product the form starts on: the one whose page it is, when the store holds it.
 *
 * @param base The Support screen's own path.
 * @param products The products the store holds a licence for.
 * @returns The product.
 */
function initialProduct(base: string, products: SupportProduct[]): SupportProduct {
    const ownProduct: SupportProduct = base.startsWith('/ffl-checkout') ? 'ffl_checkout' : 'data_feed';

    return products.includes(ownProduct) ? ownProduct : (products[0] ?? ownProduct);
}

/**
 * What stops the ticket being sent.
 *
 * @param subject The subject as typed.
 * @param message The message, trimmed.
 * @param areUploadsReady Whether every file has finished uploading.
 * @returns What to fix, or null when it can go.
 */
function formProblem(subject: string, message: string, areUploadsReady: boolean): string | null {
    if (subject.trim() === '') return t('Give the ticket a subject.');
    if (message.length < 10) return t('Tell us a little more: what were you trying to do, and what happened?');
    if (!areUploadsReady) return t('Wait for the files to finish uploading.');

    return null;
}
